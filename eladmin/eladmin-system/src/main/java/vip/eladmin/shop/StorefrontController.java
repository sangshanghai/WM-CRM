package vip.eladmin.shop;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vip.eladmin.common.annotation.Limit;
import vip.eladmin.common.annotation.rest.AnonymousGetMapping;
import vip.eladmin.common.annotation.rest.AnonymousPostMapping;
import vip.eladmin.common.enums.LimitType;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "商城前台")
@RequestMapping("/api/storefront")
public class StorefrontController {

    private final ShopService shop;
    private final ShopOrderService orders;
    private final StorefrontFeaturedService featured;

    @AnonymousGetMapping("/featured")
    public StorefrontFeaturedService.Display featured() {
        return featured.display();
    }

    @AnonymousPostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    @Limit(key = "storefront_orders", name = "提交商城订单", period = 60, count = 10, limitType = LimitType.IP)
    public ShopOrderService.Receipt placeOrder(@Valid @RequestBody ShopOrderService.OrderInput order) {
        return orders.place(order);
    }

    @AnonymousGetMapping("/products")
    public List<ShopService.CatalogItem> products() {
        return shop.catalog();
    }

    @AnonymousGetMapping("/products/{sku}")
    public ShopService.ProductDetail product(@PathVariable String sku) {
        return shop.productDetail(sku);
    }

    @AnonymousGetMapping("/announcements")
    public List<ShopService.AnnouncementView> announcements(
            @RequestParam(defaultValue = "ZH") StoreAnnouncement.Language language) {
        return shop.publishedAnnouncements(language);
    }

    @AnonymousPostMapping("/inquiries")
    @ResponseStatus(HttpStatus.CREATED)
    @Limit(key = "storefront_inquiries", name = "提交批发询盘", period = 60, count = 10, limitType = LimitType.IP)
    public Receipt submitInquiry(@Valid @RequestBody ShopRequests.Inquiry request) {
        return new Receipt(shop.submitInquiry(request));
    }

    public record Receipt(long id) {}
}
