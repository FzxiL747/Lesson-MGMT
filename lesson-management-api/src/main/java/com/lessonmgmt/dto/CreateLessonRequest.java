package com.lessonmgmt.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateLessonRequest {
    @NotBlank private String date;       // yyyy-MM-dd
    @NotBlank private String startTime;  // HH:mm
    @NotBlank private String endTime;    // HH:mm
    @NotBlank private String topic;
    private String notes = "";
    private String status = "SCHEDULED";
}
