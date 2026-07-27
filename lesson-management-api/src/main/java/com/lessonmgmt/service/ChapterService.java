package com.lessonmgmt.service;

import com.lessonmgmt.entity.Chapter;
import com.lessonmgmt.repository.ChapterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChapterService {
    private final ChapterRepository repo;

    public List<Chapter> findByTermId(Long termId) {
        return repo.findByTermIdOrderByUnitNumberAsc(termId);
    }

    public Chapter findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Chapter not found: " + id));
    }

    public Chapter create(Long termId, Chapter c) {
        c.setTermId(termId);
        return repo.save(c);
    }
}
