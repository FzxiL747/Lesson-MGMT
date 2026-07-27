package com.lessonmgmt.controller;

import com.lessonmgmt.dto.CreateMaterialRequest;
import com.lessonmgmt.entity.LessonMaterial;
import com.lessonmgmt.service.MaterialService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lessons/{lessonId}/materials")
@RequiredArgsConstructor
public class MaterialController {

    private final MaterialService materialService;

    @GetMapping
    public List<LessonMaterial> getMaterials(@PathVariable Long lessonId) {
        return materialService.findByLessonId(lessonId);
    }

    @PostMapping
    public LessonMaterial addMaterial(@PathVariable Long lessonId, @RequestBody CreateMaterialRequest req) {
        return materialService.create(lessonId, req);
    }
}
