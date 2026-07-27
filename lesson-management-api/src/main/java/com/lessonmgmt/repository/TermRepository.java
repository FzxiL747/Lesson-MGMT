package com.lessonmgmt.repository;

import com.lessonmgmt.entity.Term;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TermRepository extends JpaRepository<Term, Long> {
    List<Term> findBySubjectIdOrderByOrderAsc(Long subjectId);
}
