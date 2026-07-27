package com.lessonmgmt.controller;

import com.lessonmgmt.entity.Term;
import com.lessonmgmt.service.TermService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TermController {

    private final TermService termService;

    @GetMapping("/subjects/{subjectId}/terms")
    public List<Term> getTermsBySubject(@PathVariable Long subjectId) {
        return termService.findBySubjectId(subjectId);
    }

    @GetMapping("/terms/{id}")
    public Term getTerm(@PathVariable Long id) {
        return termService.findById(id);
    }

    @PostMapping("/subjects/{subjectId}/terms")
    public Term createTerm(@PathVariable Long subjectId, @RequestBody Term term) {
        return termService.create(subjectId, term);
    }
}
