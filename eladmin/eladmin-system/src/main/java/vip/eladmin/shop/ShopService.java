package vip.eladmin.shop;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import vip.eladmin.common.exception.BadRequestException;
import vip.eladmin.common.model.PageResult;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.EnumSet;
import java.util.List;
import java.util.Objects;

@Service
public class ShopService {

    private final StoreProductRepository products;
    private final WholesaleInquiryRepository inquiries;
    private final StoreAnnouncementRepository announcements;
    private final ProductPresentationService presentations;
    private final EntityManager entityManager;
    private final TransactionTemplate transactions;

    public ShopService(StoreProductRepository products, WholesaleInquiryRepository inquiries,
                       StoreAnnouncementRepository announcements,
                       ProductPresentationService presentations, EntityManager entityManager,
                       PlatformTransactionManager transactionManager) {
        this.products = products;
        this.inquiries = inquiries;
        this.announcements = announcements;
        this.presentations = presentations;
        this.entityManager = entityManager;
        this.transactions = new TransactionTemplate(transactionManager);
    }

    public List<CatalogItem> catalog() {
        List<StoreProduct> catalog = products.findAllByPublishedTrueOrderByIdAsc();
        var covers = presentations.covers(catalog);
        return catalog.stream()
                .map(product -> CatalogItem.from(product, covers.get(product.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductDetail productDetail(String sku) {
        StoreProduct product = products.findBySkuAndPublishedTrue(sku)
                .orElseThrow(() -> new BadRequestException(HttpStatus.NOT_FOUND, "商品已下架或不存在"));
        ProductPresentation.Content content = presentations.get(product.getId());
        String cover = content.gallery().isEmpty() ? null : content.gallery().get(0);
        return new ProductDetail(CatalogItem.from(product, cover), content);
    }

    public ProductPresentation.Content presentation(long id) {
        if (!products.existsById(id)) {
            throw new BadRequestException(HttpStatus.NOT_FOUND, "商品不存在");
        }
        return presentations.get(id);
    }

    public PageResult<StoreProduct> products(String keyword, Pageable pageable) {
        String search = keyword == null ? "" : keyword.strip();
        Page<StoreProduct> page = search.isEmpty()
                ? products.findAll(pageable)
                : products.findBySkuContainingIgnoreCaseOrNameZhContainingIgnoreCaseOrderByIdAsc(search, search, pageable);
        return new PageResult<>(page.getContent(), page.getTotalElements());
    }

    @Transactional
    public void createProduct(ShopRequests.Product input) {
        StoreProduct product = new StoreProduct();
        product.setSku(input.sku());
        applyProduct(product, input);
        try {
            products.saveAndFlush(product);
        } catch (DataIntegrityViolationException ex) {
            throw new BadRequestException(HttpStatus.CONFLICT, "商品编码已存在");
        }
        presentations.save(product.getId(), input.content());
    }

    @Transactional
    public void updateProduct(long id, ShopRequests.Product input) {
        StoreProduct product = products.findById(id)
                .orElseThrow(() -> new BadRequestException(HttpStatus.NOT_FOUND, "商品不存在"));
        verifyVersion(product.getVersion(), input.version());
        if (!product.getSku().equals(input.sku())) {
            throw new BadRequestException("商品编码创建后不能修改");
        }
        applyProduct(product, input);
        try {
            if (input.content() != null) {
                entityManager.lock(product, LockModeType.PESSIMISTIC_FORCE_INCREMENT);
                presentations.save(product.getId(), input.content());
            }
            products.flush();
        } catch (ObjectOptimisticLockingFailureException ex) {
            throw staleRecord();
        }
    }

    private static void applyProduct(StoreProduct product, ShopRequests.Product input) {
        product.setCategory(input.category());
        product.setNameZh(input.nameZh().strip());
        product.setNameEn(input.nameEn().strip());
        product.setNameDe(input.nameDe().strip());
        product.setNameRu(input.nameRu().strip());
        product.setDescription(normalize(input.description()));
        product.setSpecs(normalize(input.specs()));
        product.setUnitsPerCase(input.unitsPerCase());
        product.setUsdPrice(input.usdPrice());
        product.setEurPrice(input.eurPrice());
        product.setRubPrice(input.rubPrice());
        product.setPublished(input.published());
    }

    public long submitInquiry(ShopRequests.Inquiry input) {
        String requestId = input.requestId().toString();
        try {
            return Objects.requireNonNull(transactions.execute(status -> {
                var existing = inquiries.findByRequestId(requestId);
                if (existing.isPresent()) {
                    return repeatInquiry(existing.get(), input);
                }
                return createInquiry(input, requestId);
            }));
        } catch (DataIntegrityViolationException ex) {
            // The first request may have committed while a retry was inserting the same reference.
            return inquiries.findByRequestId(requestId).map(existing -> repeatInquiry(existing, input))
                    .orElseThrow(() -> ex);
        }
    }

    private long createInquiry(ShopRequests.Inquiry input, String requestId) {
        StoreProduct product = products.findBySkuAndPublishedTrue(input.sku())
                .orElseThrow(() -> new BadRequestException(HttpStatus.NOT_FOUND, "商品已下架或不存在"));
        WholesaleInquiry inquiry = new WholesaleInquiry();
        inquiry.setRequestId(requestId);
        inquiry.setProductSku(product.getSku());
        inquiry.setProductName(product.getNameZh());
        inquiry.setCases(input.cases());
        inquiry.setUnitsPerCase(product.getUnitsPerCase());
        inquiry.setTotalUnits(input.cases() * product.getUnitsPerCase());
        inquiry.setCountry(input.country());
        inquiry.setContactName(input.contactName().strip());
        inquiry.setEmail(input.email().strip());
        inquiry.setMessage(normalize(input.message()));
        inquiry.setStatus(WholesaleInquiry.Status.NEW);
        inquiry.setCreatedAt(Instant.now());
        return inquiries.saveAndFlush(inquiry).getId();
    }

    private static long repeatInquiry(WholesaleInquiry saved, ShopRequests.Inquiry input) {
        if (!saved.getProductSku().equals(input.sku()) || saved.getCases() != input.cases()
                || saved.getCountry() != input.country()
                || !saved.getContactName().equals(input.contactName().strip())
                || !saved.getEmail().equals(input.email().strip())
                || !Objects.equals(saved.getMessage(), normalize(input.message()))) {
            throw new BadRequestException(HttpStatus.CONFLICT, "询盘提交编号已使用");
        }
        return saved.getId();
    }

    public PageResult<WholesaleInquiry> inquiries(WholesaleInquiry.Status status, Pageable pageable) {
        Page<WholesaleInquiry> page = status == null ? inquiries.findAll(pageable) : inquiries.findByStatus(status, pageable);
        return new PageResult<>(page.getContent(), page.getTotalElements());
    }

    @Transactional
    public void updateInquiry(long id, ShopRequests.FollowUp input) {
        WholesaleInquiry inquiry = inquiries.findById(id)
                .orElseThrow(() -> new BadRequestException(HttpStatus.NOT_FOUND, "询盘不存在"));
        verifyVersion(inquiry.getVersion(), input.version());
        if (input.status() == WholesaleInquiry.Status.QUOTED && input.quoteAmount() == null) {
            throw new BadRequestException("请填写报价金额");
        }
        inquiry.setStatus(input.status());
        inquiry.setQuoteAmount(input.quoteAmount());
        inquiry.setFollowUpNote(normalize(input.followUpNote()));
        inquiry.setUpdatedAt(Instant.now());
        try {
            inquiries.flush();
        } catch (ObjectOptimisticLockingFailureException ex) {
            throw staleRecord();
        }
    }

    public PageResult<StoreAnnouncement> announcements(Pageable pageable) {
        Page<StoreAnnouncement> page = announcements.findAll(pageable);
        return new PageResult<>(page.getContent(), page.getTotalElements());
    }

    public List<AnnouncementView> publishedAnnouncements(StoreAnnouncement.Language language) {
        return announcements.findTop5ByPublishedTrueAndLanguageInOrderByIdDesc(
                        EnumSet.of(StoreAnnouncement.Language.ALL, language)).stream()
                .map(item -> new AnnouncementView(item.getTitle(), item.getContent()))
                .toList();
    }

    @Transactional
    public void createAnnouncement(ShopRequests.Announcement input) {
        StoreAnnouncement announcement = new StoreAnnouncement();
        applyAnnouncement(announcement, input);
        announcements.save(announcement);
    }

    @Transactional
    public void updateAnnouncement(long id, ShopRequests.Announcement input) {
        StoreAnnouncement announcement = announcements.findById(id)
                .orElseThrow(() -> new BadRequestException(HttpStatus.NOT_FOUND, "公告不存在"));
        verifyVersion(announcement.getVersion(), input.version());
        applyAnnouncement(announcement, input);
        try {
            announcements.flush();
        } catch (ObjectOptimisticLockingFailureException ex) {
            throw staleRecord();
        }
    }

    private static void applyAnnouncement(StoreAnnouncement announcement, ShopRequests.Announcement input) {
        announcement.setTitle(input.title().strip());
        announcement.setContent(input.content().strip());
        announcement.setLanguage(input.language());
        announcement.setPublished(input.published());
    }

    private static void verifyVersion(Long current, Long submitted) {
        if (!Objects.equals(current, submitted)) throw staleRecord();
    }

    private static BadRequestException staleRecord() {
        return new BadRequestException(HttpStatus.CONFLICT, "记录已更新，请刷新后重试");
    }

    private static String normalize(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }

    public record AnnouncementView(String title, String content) {}

    public record CatalogItem(
            String sku, StoreProduct.Category category, String nameZh, String nameEn, String nameDe, String nameRu,
            String description, String specs, int unitsPerCase, BigDecimal usdPrice, BigDecimal eurPrice, BigDecimal rubPrice,
            String cover
    ) {
        static CatalogItem from(StoreProduct product, String cover) {
            return new CatalogItem(product.getSku(), product.getCategory(), product.getNameZh(), product.getNameEn(),
                    product.getNameDe(), product.getNameRu(), product.getDescription(), product.getSpecs(),
                    product.getUnitsPerCase(), product.getUsdPrice(), product.getEurPrice(), product.getRubPrice(), cover);
        }
    }

    public record ProductDetail(CatalogItem product, ProductPresentation.Content content) {}
}
