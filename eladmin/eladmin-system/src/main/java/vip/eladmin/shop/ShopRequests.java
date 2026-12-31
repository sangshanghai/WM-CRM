package vip.eladmin.shop;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.UUID;

public final class ShopRequests {

    private ShopRequests() {}

    public record Product(
            @NotBlank @Size(max = 40) @Pattern(regexp = "[a-z0-9]+(?:-[a-z0-9]+)*") String sku,
            @NotNull StoreProduct.Category category,
            @NotBlank @Size(max = 120) String nameZh,
            @NotBlank @Size(max = 120) String nameEn,
            @NotBlank @Size(max = 120) String nameDe,
            @NotBlank @Size(max = 120) String nameRu,
            @Size(max = 500) String description,
            @Size(max = 250) String specs,
            @NotNull @Min(1) @Max(9999) Integer unitsPerCase,
            @NotNull @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal usdPrice,
            @NotNull @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal eurPrice,
            @NotNull @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal rubPrice,
            @NotNull Boolean published,
            Long version,
            @Valid ProductPresentation.Content content
    ) {}

    public record Inquiry(
            @NotNull UUID requestId,
            @NotBlank @Size(max = 40) @Pattern(regexp = "[a-z0-9]+(?:-[a-z0-9]+)*") String sku,
            @NotNull @Min(1) @Max(9999) Integer cases,
            @NotNull WholesaleInquiry.Country country,
            @NotBlank @Size(max = 100) String contactName,
            @NotBlank @Email @Size(max = 254) String email,
            @Size(max = 1000) String message
    ) {}

    public record FollowUp(
            @NotNull Long version,
            @NotNull WholesaleInquiry.Status status,
            @Positive @Digits(integer = 10, fraction = 2) BigDecimal quoteAmount,
            @Size(max = 1000) String followUpNote
    ) {}

    public record Announcement(
            @NotBlank @Size(max = 120) String title,
            @NotBlank @Size(max = 2000) String content,
            @NotNull StoreAnnouncement.Language language,
            @NotNull Boolean published,
            Long version
    ) {}
}
