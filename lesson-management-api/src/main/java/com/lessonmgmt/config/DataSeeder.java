package com.lessonmgmt.config;

import com.lessonmgmt.entity.*;
import com.lessonmgmt.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** Seeds database with complete subjects, terms, chapters, lessons, students, and attendance */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepo;
    private final SubjectRepository subjectRepo;
    private final TermRepository termRepo;
    private final ChapterRepository chapterRepo;
    private final LessonRepository lessonRepo;
    private final StudentRepository studentRepo;
    private final AttendanceRepository attendanceRepo;
    private final PasswordEncoder encoder;

    @Override
    public void run(String... args) {
        ensureUsersAndStudents();
        seedAllSubjectsAndHierarchy();
        redistributeLessonDates();
        ensureAttendanceRecords();
    }

    private void ensureUsersAndStudents() {
        if (userRepo.count() == 0) {
            AppUser teacher = new AppUser(null, "Ada Sharma", "teacher@demo.io", encoder.encode("teachpass@123"), AppUser.Role.TEACHER, "+1 234 567 890", java.time.Instant.now());
            userRepo.save(teacher);
        }

        if (studentRepo.count() < 10) {
            String[] firstNames = {"Ravi","Aarav","Isha","Neha","Kabir","Anaya","Rohan","Meera","Devansh","Priya","Arjun","Sara","Vikram","Diya","Aditya","Zara","Nikhil","Tara","Rehan","Kavya"};
            String[] lastNames  = {"Menon","Kapoor","Patel","Rao","Iyer","Shah","Reddy","Khan","Verma","Sharma","Bose","Malhotra","Nair","Singh","Chatterjee","Gupta","Joshi","Das","Bhat","Pillai"};

            for (int i = 0; i < firstNames.length; i++) {
                String fullName = firstNames[i] + " " + lastNames[i];
                String email = firstNames[i].toLowerCase() + "." + lastNames[i].toLowerCase() + "@class.demo";
                
                final int idx = i;
                Student existing = studentRepo.findAll().stream()
                        .filter(s -> s.getFullName().equalsIgnoreCase(fullName))
                        .findFirst()
                        .orElse(null);

                if (existing == null) {
                    AppUser sUser = userRepo.findByEmail(email).orElseGet(() ->
                        userRepo.save(new AppUser(null, fullName, email, encoder.encode("studpass@123"), AppUser.Role.STUDENT, "+1 987 654 32" + (10 + idx), java.time.Instant.now()))
                    );

                    studentRepo.save(new Student(
                        null,
                        sUser.getId(),
                        fullName,
                        email,
                        lastNames[idx] + " Guardian",
                        "+1 987 654 32" + (10 + idx),
                        "2008-05-14",
                        "2023-09-01"
                    ));
                }
            }
        }
    }

    private void seedAllSubjectsAndHierarchy() {
        LocalDate now = LocalDate.now();

        List<SubjectDef> defs = List.of(
            new SubjectDef("Artificial Intelligence", "🧠", "lavender", "Foundations of AI, search, and learning.",
                List.of(
                    List.of("Intro to AI", "Uninformed Search", "Informed Search", "Adversarial Search", "Constraint Satisfaction"),
                    List.of("Knowledge Representation", "Logic & Inference", "Probabilistic Reasoning", "Bayesian Networks", "Decision Theory"),
                    List.of("ML Foundations", "Neural Networks", "Reinforcement Learning", "Ethics of AI", "Case Studies")
                )
            ),
            new SubjectDef("Computer Networks", "🌐", "blue", "OSI/TCP-IP, routing, and modern protocols.",
                List.of(
                    List.of("Networking Basics", "Physical Layer", "Data Link Layer", "Network Layer", "Transport Layer"),
                    List.of("Application Layer", "HTTP & Web", "DNS Internals", "Network Security", "Wireless Networks"),
                    List.of("Advanced Routing", "SDN Basics", "QoS & Traffic Mgmt", "Cloud Networking", "Case Studies")
                )
            ),
            new SubjectDef("Operating Systems", "🖥️", "mint", "Processes, memory, filesystems, concurrency.",
                List.of(
                    List.of("OS Overview", "Processes", "Threads & Concurrency", "CPU Scheduling", "Synchronization"),
                    List.of("Memory Management", "Virtual Memory", "File Systems", "I/O Systems", "Storage"),
                    List.of("Distributed OS", "Security", "Virtualization", "Containers", "Case Studies")
                )
            ),
            new SubjectDef("Basics of Data Science", "📊", "yellow", "Stats, exploration, and intro modelling.",
                List.of(
                    List.of("What is DS?", "Data Types", "Exploratory Analysis", "Visualization", "Descriptive Stats"),
                    List.of("Probability", "Inferential Stats", "Regression", "Classification", "Clustering"),
                    List.of("Feature Engineering", "Model Evaluation", "Pipelines", "Ethics & Bias", "Capstone Review")
                )
            ),
            new SubjectDef("Competitive Programming", "⚡", "pink", "Algorithms, DS, and problem-solving.",
                List.of(
                    List.of("Complexity Basics", "Arrays & Strings", "Sorting", "Searching", "Hashing"),
                    List.of("Recursion", "Dynamic Programming", "Greedy", "Graphs", "Trees"),
                    List.of("Segment Trees", "Number Theory", "Game Theory", "Advanced DP", "Contest Practice")
                )
            ),
            new SubjectDef("Mathematics", "📐", "blue", "Advanced calculus and algebra.",
                List.of(
                    List.of("Algebraic Expressions", "Linear Equations", "Quadratic Functions", "Polynomials", "Matrices"),
                    List.of("Limits & Continuity", "Derivatives", "Integration", "Differential Equations", "Vectors"),
                    List.of("Probability Basics", "Statistics", "Combinatorics", "Series & Sequences", "Revision")
                )
            ),
            new SubjectDef("Physics", "⚛️", "purple", "Classical mechanics and electromagnetism.",
                List.of(
                    List.of("Kinematics", "Newton's Laws", "Work & Energy", "Momentum", "Rotational Motion"),
                    List.of("Electric Charges", "Gauss Law", "Electric Potential", "Current & Resistance", "Circuits"),
                    List.of("Magnetic Fields", "Induction", "AC Circuits", "Optics", "Modern Physics")
                )
            )
        );

        for (SubjectDef def : defs) {
            Subject subject = subjectRepo.findByName(def.name).orElseGet(() ->
                subjectRepo.save(new Subject(null, def.name, def.icon, def.accentColor, def.description))
            );

            List<Term> existingTerms = termRepo.findBySubjectIdOrderByOrderAsc(subject.getId());
            List<String> termNames = List.of("Term 1", "Term 2", "Final Revision");

            for (int tIdx = 0; tIdx < 3; tIdx++) {
                int termOrder = tIdx + 1;
                String tName = termNames.get(tIdx);
                Term term = existingTerms.stream()
                    .filter(t -> t.getOrder() == termOrder)
                    .findFirst()
                    .orElseGet(() -> termRepo.save(new Term(null, subject.getId(), tName, termOrder)));

                List<Chapter> existingChapters = chapterRepo.findByTermIdOrderByUnitNumberAsc(term.getId());
                List<String> chapterTitles = def.chaptersByTerm.get(tIdx);

                for (int cIdx = 0; cIdx < chapterTitles.size(); cIdx++) {
                    int unitNum = cIdx + 1;
                    String title = chapterTitles.get(cIdx);
                    Chapter chapter = existingChapters.stream()
                        .filter(c -> c.getUnitNumber() == unitNum)
                        .findFirst()
                        .orElseGet(() -> chapterRepo.save(new Chapter(null, term.getId(), unitNum, title, title + " — introduction, worked examples, and practice.")));

                    List<Lesson> existingLessons = lessonRepo.findByChapterIdOrderByDateAscStartTimeAsc(chapter.getId());
                    if (existingLessons.isEmpty()) {
                        lessonRepo.save(new Lesson(null, chapter.getId(), now.toString(), "09:00", "10:00", title + " — overview", "Covered introduction and key concepts.", Lesson.LessonStatus.COMPLETED));
                        lessonRepo.save(new Lesson(null, chapter.getId(), now.toString(), "11:00", "12:00", title + " — deep dive", "", Lesson.LessonStatus.SCHEDULED));
                        lessonRepo.save(new Lesson(null, chapter.getId(), now.toString(), "14:00", "15:00", title + " — practice set", "", Lesson.LessonStatus.SCHEDULED));
                    }
                }
            }
        }
    }

    private void redistributeLessonDates() {
        LocalDate now = LocalDate.now();
        List<Lesson> lessons = lessonRepo.findAll();
        
        String[][] slots = {
            {"09:00", "10:00"},
            {"10:15", "11:15"},
            {"11:30", "12:30"},
            {"14:00", "15:00"}
        };

        for (int i = 0; i < lessons.size(); i++) {
            Lesson l = lessons.get(i);
            int dayOffset = (i / 4) - 10; // Spreads lessons 4 per day across 25 days
            int slotIdx = i % 4;

            l.setDate(now.plusDays(dayOffset).toString());
            l.setStartTime(slots[slotIdx][0]);
            l.setEndTime(slots[slotIdx][1]);

            if (dayOffset < 0) {
                l.setStatus(Lesson.LessonStatus.COMPLETED);
            } else if (dayOffset == 0 && slotIdx < 2) {
                l.setStatus(Lesson.LessonStatus.COMPLETED);
            } else if (i % 11 == 0) {
                l.setStatus(Lesson.LessonStatus.CANCELLED);
            } else {
                l.setStatus(Lesson.LessonStatus.SCHEDULED);
            }
        }
        lessonRepo.saveAll(lessons);
    }

    private void ensureAttendanceRecords() {
        List<Student> students = studentRepo.findAll();
        if (students.isEmpty()) return;

        List<Lesson> lessons = lessonRepo.findAll();
        Attendance.AttendanceStatus[] statuses = Attendance.AttendanceStatus.values();

        List<Attendance> toSave = new ArrayList<>();
        for (Lesson lesson : lessons) {
            List<Attendance> existingAtt = attendanceRepo.findByLessonId(lesson.getId());
            if (existingAtt.isEmpty()) {
                for (int i = 0; i < students.size(); i++) {
                    Student student = students.get(i);
                    Attendance att = new Attendance();
                    att.setLessonId(lesson.getId());
                    att.setStudentId(student.getId());
                    att.setStatus(statuses[(int) ((lesson.getId() + student.getId() + i) % statuses.length)]);
                    att.setRemarks("");
                    toSave.add(att);
                }
            }
        }

        if (!toSave.isEmpty()) {
            attendanceRepo.saveAll(toSave);
        }
    }

    private static class SubjectDef {
        String name;
        String icon;
        String accentColor;
        String description;
        List<List<String>> chaptersByTerm;

        SubjectDef(String name, String icon, String accentColor, String description, List<List<String>> chaptersByTerm) {
            this.name = name;
            this.icon = icon;
            this.accentColor = accentColor;
            this.description = description;
            this.chaptersByTerm = chaptersByTerm;
        }
    }
}
