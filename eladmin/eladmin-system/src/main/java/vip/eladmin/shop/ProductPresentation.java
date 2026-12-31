package vip.eladmin.shop;

import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "shop_product_presentation")
public class ProductPresentation {
    @Id
    private Long productId;

    @Column(length = 600)
    private String cover;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private Content content;

    public record Content(
            @Size(max = 40) List<@NotBlank @Size(max = 600) String> gallery,
            @Size(max = 100) List<@NotNull @Valid Block> blocks
    ) {
        public static Content empty() {
            return new Content(List.of(), List.of());
        }
    }

    public enum BlockType { TEXT, IMAGE }

    public record Block(@NotNull BlockType type, @NotBlank @Size(max = 4000) String value) {}
}
