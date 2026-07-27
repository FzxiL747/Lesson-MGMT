package com.lessonmgmt.repository;

import com.lessonmgmt.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByLessonId(Long lessonId);

    List<Attendance> findByStudentId(Long studentId);

    @Modifying
    @Query("DELETE FROM Attendance a WHERE a.lessonId = :lessonId")
    void deleteByLessonId(Long lessonId);

    @Query("SELECT COUNT(a) FROM Attendance a WHERE a.lessonId IN :lessonIds AND a.status = 'PRESENT'")
    long countPresentForLessons(List<Long> lessonIds);
}
