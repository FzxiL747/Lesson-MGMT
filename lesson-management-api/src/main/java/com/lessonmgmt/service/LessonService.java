package com.lessonmgmt.service;

import com.lessonmgmt.dto.CreateLessonRequest;
import com.lessonmgmt.dto.LessonUpdateRequest;
import com.lessonmgmt.entity.*;
import com.lessonmgmt.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class LessonService {

    private final LessonRepository repo;
    private final SubjectRepository subjectRepo;
    private final TermRepository termRepo;
    private final ChapterRepository chapterRepo;

    public List<Lesson> findByChapterId(Long chapterId) {
        return repo.findByChapterIdOrderByDateAscStartTimeAsc(chapterId);
    }

    public List<Map<String, Object>> findInRange(String from, String to) {
        List<Lesson> lessons = repo.findByDateBetweenOrderByDateAscStartTimeAsc(from, to);
        List<Subject> subjects = subjectRepo.findAll();

        Map<Long, SubjectMeta> lookup = new HashMap<>();
        for (Subject s : subjects) {
            List<Term> terms = termRepo.findBySubjectIdOrderByOrderAsc(s.getId());
            for (Term t : terms) {
                List<Chapter> chapters = chapterRepo.findByTermIdOrderByUnitNumberAsc(t.getId());
                for (Chapter c : chapters) {
                    SubjectMeta meta = new SubjectMeta();
                    meta.subjectId = s.getId();
                    meta.subjectName = s.getName();
                    meta.accentColor = s.getAccentColor();
                    meta.termId = t.getId();
                    lookup.put(c.getId(), meta);
                }
            }
        }

        return lessons.stream().map(l -> {
            SubjectMeta meta = lookup.get(l.getChapterId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", l.getId());
            m.put("chapterId", l.getChapterId());
            m.put("date", l.getDate());
            m.put("startTime", l.getStartTime());
            m.put("endTime", l.getEndTime());
            m.put("topic", l.getTopic());
            m.put("notes", l.getNotes());
            m.put("status", l.getStatus().name());
            m.put("subjectId", meta != null ? meta.subjectId : null);
            m.put("termId", meta != null ? meta.termId : null);
            m.put("subjectName", meta != null ? meta.subjectName : "—");
            m.put("subjectColor", meta != null ? meta.accentColor : "blue");
            return m;
        }).toList();
    }

    public Lesson findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Lesson not found: " + id));
    }

    public Lesson create(Long chapterId, CreateLessonRequest req) {
        Lesson l = new Lesson();
        l.setChapterId(chapterId);
        l.setDate(req.getDate());
        l.setStartTime(req.getStartTime());
        l.setEndTime(req.getEndTime());
        l.setTopic(req.getTopic());
        l.setNotes(req.getNotes() != null ? req.getNotes() : "");
        l.setStatus(Lesson.LessonStatus.valueOf(
            req.getStatus() != null ? req.getStatus() : "SCHEDULED"));
        return repo.save(l);
    }

    public Lesson update(Long id, LessonUpdateRequest req) {
        Lesson l = findById(id);
        if (req.getStatus() != null) {
            l.setStatus(Lesson.LessonStatus.valueOf(req.getStatus()));
        }
        if (req.getNotes() != null) {
            l.setNotes(req.getNotes());
        }
        return repo.save(l);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    private static class SubjectMeta {
        Long subjectId;
        String subjectName;
        String accentColor;
        Long termId;
    }
}
