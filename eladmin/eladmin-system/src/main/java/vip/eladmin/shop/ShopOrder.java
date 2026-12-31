package vip.eladmin.shop;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "shop_sales_order")
public class ShopOrder {
    public enum Status { NEW, CONFIRMED, COMPLETED, CANCELLED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Version
    private Long version;
    @JsonIgnore
    @Column(nullable = false, unique = true, length = 36)
    private String requestId;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 2)
    private WholesaleInquiry.Country country;
    @Column(nullable = false, length = 3)
    private String currency;
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "order_lines", nullable = false)
    private List<Line> lines;
    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal total;
    @Column(nullable = false, length = 100)
    private String contactName;
    @Column(nullable = false, length = 254)
    private String email;
    @Column(nullable = false, length = 500)
    private String address;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private Status status;
    @Column(nullable = false)
    private Instant createdAt;

    public record Line(String sku, String name, int quantity, BigDecimal unitPrice) {}
}
