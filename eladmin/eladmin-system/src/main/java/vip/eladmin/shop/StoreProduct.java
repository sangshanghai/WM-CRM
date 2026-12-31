package vip.eladmin.shop;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Getter
@Setter
@Table(name = "shop_product")
public class StoreProduct {

    public enum Category { KITCHEN, STORAGE, BATH }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Version
    private Long version;

    @Column(nullable = false, unique = true, updatable = false, length = 40)
    private String sku;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private Category category;

    @Column(nullable = false, length = 120)
    private String nameZh;
    @Column(nullable = false, length = 120)
    private String nameEn;
    @Column(nullable = false, length = 120)
    private String nameDe;
    @Column(nullable = false, length = 120)
    private String nameRu;

    @Column(length = 500)
    private String description;
    @Column(length = 250)
    private String specs;
    @Column(nullable = false)
    private int unitsPerCase;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal usdPrice;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal eurPrice;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal rubPrice;
    @Column(nullable = false)
    private boolean published;
}
