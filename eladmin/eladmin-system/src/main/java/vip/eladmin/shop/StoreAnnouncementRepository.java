package vip.eladmin.shop;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface StoreAnnouncementRepository extends JpaRepository<StoreAnnouncement, Long> {
    List<StoreAnnouncement> findTop5ByPublishedTrueAndLanguageInOrderByIdDesc(
            Collection<StoreAnnouncement.Language> languages);
}
