package com.lessonmgmt.controller;

import com.lessonmgmt.entity.Chapter;
import com.lessonmgmt.service.ChapterService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ChapterController {

    private final ChapterService chapterService;

    @GetMapping("/terms/{termId}/chapters")
    public List<Chapter> getChaptersByTerm(@PathVariable Long termId) {
        return chapterService.findByTermId(termId);
    }

    @GetMapping("/chapters/{id}")
    public Chapter getChapter(@PathVariable Long id) {
        return chapterService.findById(id);
    }

    @PostMapping("/terms/{termId}/chapters")
    public Chapter createChapter(@PathVariable Long termId, @RequestBody Chapter chapter) {
        return chapterService.create(termId, chapter);
    }
}
