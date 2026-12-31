package vip.eladmin.shop;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "shop_storefront_featured")
public class StorefrontFeatured {
    public enum Mode { PRODUCTS, IMAGES }

    @Id
    private Long id;
    @Version
    private Long version;
    @Enumerated(EnumType.STRING)
    @Column(name = "display_mode", nullable = false, length = 12)
    private Mode mode;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private List<Long> productIds;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private List<String> bannerImages;
}
