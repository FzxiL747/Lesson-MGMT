package com.lessonmgmt.service;

import com.lessonmgmt.dto.AttendanceRowRequest;
import com.lessonmgmt.entity.Attendance;
import com.lessonmgmt.repository.AttendanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository repo;

    public List<Attendance> findByLessonId(Long lessonId) {
        return repo.findByLessonId(lessonId);
    }

    public List<Attendance> findByStudentId(Long studentId) {
        return repo.findByStudentId(studentId);
    }

    /**
     * Bulk replace — deletes all existing rows for the lesson, then inserts the new set.
     * Wrapped in a transaction so it's atomic.
     */
    @Transactional
    public List<Attendance> bulkSubmit(Long lessonId, List<AttendanceRowRequest> rows) {
        repo.deleteByLessonId(lessonId);
        List<Attendance> created = rows.stream().map(r -> {
            Attendance a = new Attendance();
            a.setLessonId(lessonId);
            a.setStudentId(r.getStudentId());
            a.setStatus(Attendance.AttendanceStatus.valueOf(r.getStatus()));
            a.setRemarks(r.getRemarks() != null ? r.getRemarks() : "");
            return a;
        }).toList();
        return repo.saveAll(created);
    }
}
