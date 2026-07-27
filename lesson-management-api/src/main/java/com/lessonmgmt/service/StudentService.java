package com.lessonmgmt.service;

import com.lessonmgmt.entity.Student;
import com.lessonmgmt.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository repo;

    public List<Student> findAll() { return repo.findAll(); }

    public Student findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Student not found: " + id));
    }

    public Optional<Student> findByUserId(Long userId) {
        return repo.findByUserId(userId);
    }
}
