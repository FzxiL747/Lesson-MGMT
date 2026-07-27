package com.lessonmgmt.service;

import com.lessonmgmt.entity.Subject;
import com.lessonmgmt.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SubjectService {
    private final SubjectRepository repo;

    public List<Subject> findAll() { return repo.findAll(); }

    public Subject findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Subject not found: " + id));
    }

    public Subject create(Subject s) { return repo.save(s); }
}
