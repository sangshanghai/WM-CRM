package vip.eladmin.shop;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.dao.DataIntegrityViolationException;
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
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ShopOrderService {
    private final ShopOrderRepository orders;
    private final StoreProductRepository products;
    private final TransactionTemplate transactions;

    public ShopOrderService(ShopOrderRepository orders, StoreProductRepository products, PlatformTransactionManager manager) {
        this.orders = orders;
        this.products = products;
        this.transactions = new TransactionTemplate(manager);
    }

    public Receipt place(OrderInput input) {
        Map<String, Integer> requested = new TreeMap<>();
        for (OrderItem item : input.items()) {
            if (requested.putIfAbsent(item.sku(), item.quantity()) != null) {
                throw new BadRequestException("商品不能重复提交");
            }
        }
        String reference = input.requestId().toString();
        try {
            return Objects.requireNonNull(transactions.execute(status -> orders.findByRequestId(reference)
                    .map(order -> replay(order, input, requested))
                    .orElseGet(() -> create(input, requested, reference))));
        } catch (DataIntegrityViolationException ex) {
            return orders.findByRequestId(reference).map(order -> replay(order, input, requested))
                    .orElseThrow(() -> ex);
        }
    }

    private Receipt create(OrderInput input, Map<String, Integer> requested, String reference) {
        Map<String, StoreProduct> available = products.findBySkuInAndPublishedTrue(requested.keySet()).stream()
                .collect(Collectors.toMap(StoreProduct::getSku, Function.identity()));
        if (requested.size() != available.size()) {
            throw new BadRequestException(HttpStatus.CONFLICT, "购物车有商品已下架，请刷新后重试");
        }

        List<ShopOrder.Line> lines = requested.entrySet().stream().map(entry -> {
            StoreProduct product = available.get(entry.getKey());
            return new ShopOrder.Line(product.getSku(), product.getNameZh(), entry.getValue(), unitPrice(product, input.country()));
        }).toList();
        BigDecimal total = lines.stream().map(line -> line.unitPrice().multiply(BigDecimal.valueOf(line.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        if (total.compareTo(input.expectedTotal()) != 0) {
            throw new BadRequestException(HttpStatus.CONFLICT, "商品价格已更新，请刷新后重新确认");
        }

        ShopOrder order = new ShopOrder();
        order.setRequestId(reference);
        order.setCountry(input.country());
        order.setCurrency(switch (input.country()) { case US -> "USD"; case DE -> "EUR"; case RU -> "RUB"; });
        order.setLines(lines);
        order.setTotal(total);
        order.setContactName(input.contactName().strip());
        order.setEmail(input.email().strip());
        order.setAddress(input.address().strip());
        order.setStatus(ShopOrder.Status.NEW);
        order.setCreatedAt(Instant.now());
        return receipt(orders.saveAndFlush(order));
    }

    private static BigDecimal unitPrice(StoreProduct product, WholesaleInquiry.Country country) {
        return switch (country) {
            case US -> product.getUsdPrice();
            case DE -> product.getEurPrice();
            case RU -> product.getRubPrice();
        };
    }

    private static Receipt replay(ShopOrder order, OrderInput input, Map<String, Integer> requested) {
        Map<String, Integer> savedItems = order.getLines().stream()
                .collect(Collectors.toMap(ShopOrder.Line::sku, ShopOrder.Line::quantity));
        if (!savedItems.equals(requested) || order.getCountry() != input.country()
                || !order.getContactName().equals(input.contactName().strip()) || !order.getAddress().equals(input.address().strip())
                || !order.getEmail().equals(input.email().strip()) || order.getTotal().compareTo(input.expectedTotal()) != 0) {
            throw new BadRequestException(HttpStatus.CONFLICT, "订单提交编号已使用");
        }
        return receipt(order);
    }

    private static Receipt receipt(ShopOrder order) {
        return new Receipt(order.getId(), order.getTotal(), order.getCurrency());
    }

    public PageResult<ShopOrder> list(Pageable pageable) {
        var page = orders.findAll(pageable);
        return new PageResult<>(page.getContent(), page.getTotalElements());
    }

    @Transactional
    public void update(long id, Update input) {
        ShopOrder order = orders.findById(id)
                .orElseThrow(() -> new BadRequestException(HttpStatus.NOT_FOUND, "订单不存在"));
        if (!Objects.equals(order.getVersion(), input.version())) throw stale();
        order.setStatus(input.status());
        try {
            orders.flush();
        } catch (ObjectOptimisticLockingFailureException ex) {
            throw stale();
        }
    }

    private static BadRequestException stale() {
        return new BadRequestException(HttpStatus.CONFLICT, "订单已更新，请刷新后重试");
    }

    public record OrderItem(@NotBlank @Size(max = 40) String sku, @NotNull @Min(1) @Max(99) Integer quantity) {}

    public record OrderInput(
            @NotNull UUID requestId,
            @NotNull WholesaleInquiry.Country country,
            @NotBlank @Size(max = 100) String contactName,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(max = 500) String address,
            @NotEmpty @Size(max = 50) List<@NotNull @Valid OrderItem> items,
            @NotNull @PositiveOrZero @Digits(integer = 16, fraction = 2) BigDecimal expectedTotal
    ) {}

    public record Receipt(long id, BigDecimal total, String currency) {}

    public record Update(@NotNull Long version, @NotNull ShopOrder.Status status) {}
}
