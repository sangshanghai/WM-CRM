package vip.eladmin.shop;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.Collection;

public interface StoreProductRepository extends JpaRepository<StoreProduct, Long> {
    List<StoreProduct> findAllByPublishedTrueOrderByIdAsc();

    Optional<StoreProduct> findBySkuAndPublishedTrue(String sku);

    List<StoreProduct> findBySkuInAndPublishedTrue(Collection<String> skus);

    Page<StoreProduct> findBySkuContainingIgnoreCaseOrNameZhContainingIgnoreCaseOrderByIdAsc(
            String sku, String name, Pageable pageable);
}
