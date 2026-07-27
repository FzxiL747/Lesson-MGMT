package com.lessonmgmt.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "student")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Links to the app_user row for this student */
    @Column(nullable = false, unique = true)
    private Long userId;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String email;

    private String guardianName;
    private String guardianContact;

    /** ISO yyyy-MM-dd */
    private String dateOfBirth;

    /** ISO yyyy-MM-dd */
    private String enrollmentDate;
}
