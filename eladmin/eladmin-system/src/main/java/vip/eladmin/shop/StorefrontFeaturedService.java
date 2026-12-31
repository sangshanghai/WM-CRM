package vip.eladmin.shop;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vip.eladmin.common.exception.BadRequestException;

import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StorefrontFeaturedService {
    private static final long CONFIG_ID = 1L;
    private final StorefrontFeaturedRepository configurations;
    private final StoreProductRepository products;

    @Transactional(readOnly = true)
    public Display display() {
        StorefrontFeatured config = configuration();
        if (config.getMode() == StorefrontFeatured.Mode.IMAGES) {
            return new Display(config.getMode(), List.of(), config.getBannerImages());
        }
        List<String> publishedSkus = orderedProducts(config.getProductIds()).stream()
                .filter(StoreProduct::isPublished)
                .map(StoreProduct::getSku)
                .toList();
        return new Display(config.getMode(), publishedSkus, List.of());
    }

    @Transactional(readOnly = true)
    public View get() {
        StorefrontFeatured config = configuration();
        List<ProductOption> selection = orderedProducts(config.getProductIds()).stream()
                .map(ProductOption::from)
                .toList();
        return new View(config.getVersion(), config.getMode(), selection, config.getBannerImages());
    }

    @Transactional
    public void save(Update input) {
        StorefrontFeatured config = configuration();
        if (!Objects.equals(config.getVersion(), input.version())) throw stale();
        List<Long> ids = input.productIds();
        if (new HashSet<>(ids).size() != ids.size()) {
            throw new BadRequestException("推荐商品不能重复");
        }
        if (products.findAllById(ids).size() != ids.size()) {
            throw new BadRequestException("所选商品不存在，请刷新后重新选择");
        }
        List<String> images = input.bannerImages().stream()
                .map(ProductPresentationService::image)
                .distinct()
                .toList();
        config.setMode(input.mode());
        config.setProductIds(List.copyOf(ids));
        config.setBannerImages(images);
        try {
            configurations.flush();
        } catch (OptimisticLockingFailureException ex) {
            throw stale();
        }
    }

    private StorefrontFeatured configuration() {
        return configurations.findById(CONFIG_ID)
                .orElseThrow(() -> new IllegalStateException("缺少商城首页推荐配置"));
    }

    private List<StoreProduct> orderedProducts(List<Long> ids) {
        if (ids.isEmpty()) return List.of();
        var byId = products.findAllById(ids).stream()
                .collect(Collectors.toMap(StoreProduct::getId, Function.identity()));
        return ids.stream().map(byId::get).filter(Objects::nonNull).toList();
    }

    private static BadRequestException stale() {
        return new BadRequestException(HttpStatus.CONFLICT, "首页推荐已被更新，请刷新后重试");
    }

    public record Update(@NotNull Long version, @NotNull StorefrontFeatured.Mode mode,
                         @NotNull @Size(max = 12) List<@NotNull @Positive Long> productIds,
                         @NotNull @Size(max = 12) List<@NotBlank @Size(max = 600) String> bannerImages) {}

    public record View(long version, StorefrontFeatured.Mode mode, List<ProductOption> products,
                       List<String> bannerImages) {}

    public record Display(StorefrontFeatured.Mode mode, List<String> skus, List<String> images) {}

    public record ProductOption(long id, String sku, String nameZh, boolean published) {
        static ProductOption from(StoreProduct product) {
            return new ProductOption(product.getId(), product.getSku(), product.getNameZh(), product.isPublished());
        }
    }
}
