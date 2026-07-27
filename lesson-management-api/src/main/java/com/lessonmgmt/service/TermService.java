package com.lessonmgmt.service;

import com.lessonmgmt.entity.Term;
import com.lessonmgmt.repository.TermRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TermService {
    private final TermRepository repo;

    public List<Term> findBySubjectId(Long subjectId) {
        return repo.findBySubjectIdOrderByOrderAsc(subjectId);
    }

    public Term findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Term not found: " + id));
    }

    public Term create(Long subjectId, Term t) {
        t.setSubjectId(subjectId);
        return repo.save(t);
    }
}
