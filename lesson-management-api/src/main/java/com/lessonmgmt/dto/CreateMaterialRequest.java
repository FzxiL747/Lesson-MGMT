package com.lessonmgmt.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateMaterialRequest {
    @NotBlank private String title;
    @NotBlank private String type;   // NOTE | ASSIGNMENT | RESOURCE
    private String content = "";
}
