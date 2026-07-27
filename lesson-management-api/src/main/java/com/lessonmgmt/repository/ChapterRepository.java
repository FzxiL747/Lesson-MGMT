package com.lessonmgmt.repository;

import com.lessonmgmt.entity.Chapter;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChapterRepository extends JpaRepository<Chapter, Long> {
    List<Chapter> findByTermIdOrderByUnitNumberAsc(Long termId);
    List<Chapter> findByTermIdIn(List<Long> termIds);
}
