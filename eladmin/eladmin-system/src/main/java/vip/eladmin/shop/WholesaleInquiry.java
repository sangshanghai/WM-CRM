package vip.eladmin.shop;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Getter
@Setter
@Table(name = "shop_inquiry")
public class WholesaleInquiry {

    public enum Country { US, DE, RU }
    public enum Status { NEW, FOLLOWING, QUOTED, CLOSED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Version
    private Long version;

    @JsonIgnore
    @Column(nullable = false, unique = true, length = 36)
    private String requestId;
    @Column(nullable = false, length = 40)
    private String productSku;
    @Column(nullable = false, length = 120)
    private String productName;
    @Column(nullable = false)
    private int cases;
    @Column(nullable = false)
    private int unitsPerCase;
    @Column(nullable = false)
    private int totalUnits;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 2)
    private Country country;
    @Column(nullable = false, length = 100)
    private String contactName;
    @Column(nullable = false, length = 254)
    private String email;
    @Column(length = 1000)
    private String message;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private Status status;
    @Column(precision = 12, scale = 2)
    private BigDecimal quoteAmount;
    @Column(length = 1000)
    private String followUpNote;
    @Column(nullable = false)
    private Instant createdAt;
    private Instant updatedAt;
}
