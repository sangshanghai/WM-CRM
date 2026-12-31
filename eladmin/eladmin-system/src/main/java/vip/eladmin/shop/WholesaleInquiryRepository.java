package vip.eladmin.shop;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WholesaleInquiryRepository extends JpaRepository<WholesaleInquiry, Long> {
    Optional<WholesaleInquiry> findByRequestId(String requestId);

    Page<WholesaleInquiry> findByStatus(WholesaleInquiry.Status status, Pageable pageable);
}
