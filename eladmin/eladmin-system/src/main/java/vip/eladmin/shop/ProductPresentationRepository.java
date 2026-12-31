package vip.eladmin.shop;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;

public interface ProductPresentationRepository extends JpaRepository<ProductPresentation, Long> {
    interface Cover {
        Long getProductId();
        String getCover();
    }

    @Query("select p.productId as productId, p.cover as cover from ProductPresentation p where p.productId in :ids and p.cover is not null")
    List<Cover> findCovers(Collection<Long> ids);
}
