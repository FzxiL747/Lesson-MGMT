package com.lessonmgmt.dto;

import lombok.Data;

/** Used for both status-only and notes-only updates on PUT /api/lessons/{id}. */
@Data
public class LessonUpdateRequest {
    /** SCHEDULED | COMPLETED | CANCELLED — null means don't update */
    private String status;
    /** null means don't update */
    private String notes;
}
