package com.lessonmgmt.repository;

import com.lessonmgmt.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface LessonRepository extends JpaRepository<Lesson, Long> {

    List<Lesson> findByChapterIdOrderByDateAscStartTimeAsc(Long chapterId);

    List<Lesson> findByDateBetweenOrderByDateAscStartTimeAsc(String from, String to);

    List<Lesson> findByChapterIdIn(List<Long> chapterIds);

    @Query("SELECT COUNT(l) FROM Lesson l WHERE l.status = 'SCHEDULED' AND l.date >= :today")
    long countUpcoming(String today);
}
