package vip.eladmin.shop;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import vip.eladmin.common.exception.BadRequestException;

import java.net.URI;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductPresentationService {
    private final ProductPresentationRepository repository;

    public ProductPresentation.Content get(long productId) {
        return repository.findById(productId).map(ProductPresentation::getContent)
                .orElseGet(ProductPresentation.Content::empty);
    }

    public Map<Long, String> covers(List<StoreProduct> products) {
        if (products.isEmpty()) return Map.of();
        return repository.findCovers(products.stream().map(StoreProduct::getId).toList()).stream()
                .collect(Collectors.toMap(ProductPresentationRepository.Cover::getProductId,
                        ProductPresentationRepository.Cover::getCover));
    }

    public void save(long productId, ProductPresentation.Content input) {
        if (input == null) return;
        List<String> gallery = input.gallery() == null ? List.of()
                : input.gallery().stream().map(ProductPresentationService::image).distinct().toList();
        List<ProductPresentation.Block> blocks = input.blocks() == null ? List.of()
                : input.blocks().stream().map(block -> new ProductPresentation.Block(block.type(),
                        block.type() == ProductPresentation.BlockType.IMAGE ? image(block.value()) : block.value().strip())).toList();
        ProductPresentation presentation = repository.findById(productId).orElseGet(ProductPresentation::new);
        presentation.setProductId(productId);
        presentation.setCover(gallery.isEmpty() ? null : gallery.get(0));
        presentation.setContent(new ProductPresentation.Content(gallery, blocks));
        repository.save(presentation);
    }

    static String image(String value) {
        try {
            URI uri = URI.create(value);
            String path = uri.getPath();
            if (!uri.isAbsolute() && uri.getRawAuthority() == null && uri.getRawQuery() == null
                    && uri.getRawFragment() == null && path != null && path.matches("/file/shop-products/[^/\\\\]+\\.(?i:jpe?g|png|webp)")) {
                return uri.toASCIIString();
            }
        } catch (IllegalArgumentException ignored) {
            // Reject malformed or non-local asset URLs below.
        }
        throw new BadRequestException("请使用上传的商品图片");
    }
}
