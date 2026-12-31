package vip.eladmin.shop;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import vip.eladmin.common.annotation.AllowedSortFields;
import vip.eladmin.common.model.PageResult;

@RestController
@RequiredArgsConstructor
@Tag(name = "商城管理")
@RequestMapping("/api/shop")
public class ShopAdminController {

    private final ShopService shop;
    private final ShopOrderService orders;
    private final StorefrontFeaturedService featured;

    @GetMapping("/featured")
    @PreAuthorize("@el.check('shopFeatured:list')")
    public StorefrontFeaturedService.View featured() {
        return featured.get();
    }

    @GetMapping("/featured/products")
    @PreAuthorize("@el.check('shopFeatured:list')")
    public PageResult<StorefrontFeaturedService.ProductOption> featuredProducts(
            @RequestParam(required = false) String keyword,
            @AllowedSortFields({"id"}) @PageableDefault(sort = "id", size = 20) Pageable pageable) {
        var page = shop.products(keyword, pageable);
        return new PageResult<>(page.getContent().stream().map(StorefrontFeaturedService.ProductOption::from).toList(),
                page.getTotalElements());
    }

    @PutMapping("/featured")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("@el.check('shopFeatured:edit')")
    public void updateFeatured(@Valid @RequestBody StorefrontFeaturedService.Update update) {
        featured.save(update);
    }

    @GetMapping("/orders")
    @PreAuthorize("@el.check('shopOrder:list')")
    public PageResult<ShopOrder> orders(
            @AllowedSortFields({"id"}) @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return orders.list(pageable);
    }

    @PutMapping("/orders/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("@el.check('shopOrder:edit')")
    public void updateOrder(@PathVariable long id, @Valid @RequestBody ShopOrderService.Update update) {
        orders.update(id, update);
    }

    @GetMapping("/products")
    @PreAuthorize("@el.check('shopProduct:list')")
    public PageResult<StoreProduct> products(@RequestParam(required = false) String keyword,
            @AllowedSortFields({"id"}) @PageableDefault(sort = "id") Pageable pageable) {
        return shop.products(keyword, pageable);
    }

    @GetMapping("/products/{id}/presentation")
    @PreAuthorize("@el.check('shopProduct:list')")
    public ProductPresentation.Content presentation(@PathVariable long id) {
        return shop.presentation(id);
    }

    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("@el.check('shopProduct:edit')")
    public void createProduct(@Valid @RequestBody ShopRequests.Product input) {
        shop.createProduct(input);
    }

    @PutMapping("/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("@el.check('shopProduct:edit')")
    public void updateProduct(@PathVariable long id, @Valid @RequestBody ShopRequests.Product input) {
        shop.updateProduct(id, input);
    }

    @GetMapping("/inquiries")
    @PreAuthorize("@el.check('shopInquiry:list')")
    public PageResult<WholesaleInquiry> inquiries(@RequestParam(required = false) WholesaleInquiry.Status status,
            @AllowedSortFields({"id"}) @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return shop.inquiries(status, pageable);
    }

    @PutMapping("/inquiries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("@el.check('shopInquiry:edit')")
    public void updateInquiry(@PathVariable long id, @Valid @RequestBody ShopRequests.FollowUp input) {
        shop.updateInquiry(id, input);
    }

    @GetMapping("/announcements")
    @PreAuthorize("@el.check('shopAnnouncement:list')")
    public PageResult<StoreAnnouncement> announcements(
            @AllowedSortFields({"id"}) @PageableDefault(sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return shop.announcements(pageable);
    }

    @PostMapping("/announcements")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("@el.check('shopAnnouncement:edit')")
    public void createAnnouncement(@Valid @RequestBody ShopRequests.Announcement input) {
        shop.createAnnouncement(input);
    }

    @PutMapping("/announcements/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("@el.check('shopAnnouncement:edit')")
    public void updateAnnouncement(@PathVariable long id, @Valid @RequestBody ShopRequests.Announcement input) {
        shop.updateAnnouncement(id, input);
    }
}
