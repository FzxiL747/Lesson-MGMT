package com.lessonmgmt.controller;

import com.lessonmgmt.dto.CreateLessonRequest;
import com.lessonmgmt.dto.LessonUpdateRequest;
import com.lessonmgmt.entity.Lesson;
import com.lessonmgmt.service.LessonService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class LessonController {

    private final LessonService lessonService;

    @GetMapping("/chapters/{chapterId}/lessons")
    public List<Lesson> getLessonsByChapter(@PathVariable Long chapterId) {
        return lessonService.findByChapterId(chapterId);
    }

    @GetMapping("/lessons")
    public List<Map<String, Object>> getLessonsInRange(@RequestParam String from, @RequestParam String to) {
        return lessonService.findInRange(from, to);
    }

    @GetMapping("/lessons/{id}")
    public Lesson getLesson(@PathVariable Long id) {
        return lessonService.findById(id);
    }

    @PostMapping("/chapters/{chapterId}/lessons")
    public Lesson createLesson(@PathVariable Long chapterId, @RequestBody CreateLessonRequest req) {
        return lessonService.create(chapterId, req);
    }

    @PutMapping("/lessons/{id}")
    public Lesson updateLesson(@PathVariable Long id, @RequestBody LessonUpdateRequest req) {
        return lessonService.update(id, req);
    }

    @DeleteMapping("/lessons/{id}")
    public ResponseEntity<Void> deleteLesson(@PathVariable Long id) {
        lessonService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
