package com.lessonmgmt.controller;

import com.lessonmgmt.dto.AttendanceRowRequest;
import com.lessonmgmt.entity.Attendance;
import com.lessonmgmt.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @GetMapping("/lessons/{lessonId}/attendance")
    public List<Attendance> getAttendanceForLesson(@PathVariable Long lessonId) {
        return attendanceService.findByLessonId(lessonId);
    }

    @GetMapping("/students/{studentId}/attendance")
    public List<Attendance> getAttendanceForStudent(@PathVariable Long studentId) {
        return attendanceService.findByStudentId(studentId);
    }

    @PostMapping("/lessons/{lessonId}/attendance")
    public List<Attendance> submitAttendance(@PathVariable Long lessonId, @RequestBody List<AttendanceRowRequest> rows) {
        return attendanceService.bulkSubmit(lessonId, rows);
    }
}
