package com.lessonmgmt.dto;

import lombok.Data;

@Data
public class AttendanceRowRequest {
    private Long studentId;
    private String status;    // PRESENT | ABSENT | LATE | EXCUSED
    private String remarks;
}
