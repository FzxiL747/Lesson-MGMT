package com.lessonmgmt.service;

import com.lessonmgmt.dto.CreateMaterialRequest;
import com.lessonmgmt.entity.LessonMaterial;
import com.lessonmgmt.repository.MaterialRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MaterialService {

    private final MaterialRepository repo;

    public List<LessonMaterial> findByLessonId(Long lessonId) {
        return repo.findByLessonId(lessonId);
    }

    public LessonMaterial create(Long lessonId, CreateMaterialRequest req) {
        LessonMaterial m = new LessonMaterial();
        m.setLessonId(lessonId);
        m.setTitle(req.getTitle());
        m.setType(LessonMaterial.MaterialType.valueOf(req.getType()));
        m.setContent(req.getContent() != null ? req.getContent() : "");
        return repo.save(m);
    }
}
