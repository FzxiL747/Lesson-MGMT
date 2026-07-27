# Lesson-management app — build plan

A single-classroom lesson/syllabus management frontend with two roles (Teacher, Student), mocked data that mirrors a future Spring Boot REST API. Ready to swap mocks for real endpoints later.

## Stack notes (heads-up)

- Lovable projects use **TanStack Router**, not React Router — the routing API is fixed. All routes and links will use TanStack equivalents; URLs, params, and layout structure will match your spec exactly.
- One shared `apiClient.ts` with a configurable `BASE_URL` (defaults to `http://localhost:8080/api`) will wrap fetch. Every service function will already have the real endpoint URL written; only a `USE_MOCKS` flag flip is needed later.
- Auth is fully mocked in-app (two seed accounts: teacher / student). JWT decode wiring is stubbed for future backend.

## Routes

```
/login
/                              → redirects to /dashboard
/dashboard                     (role-aware content)
/subjects
/subjects/$subjectId           (terms list)
/subjects/$subjectId/terms/$termId                       (chapters)
/subjects/$subjectId/terms/$termId/chapters/$chapterId   (lessons + detail panel)
/schedule
/students                      (teacher only)
/students/$studentId           (teacher only)
/settings
```

Sidebar visible on all authenticated routes. Subjects/Terms/Chapters/Lessons drill-down uses the light card style (sidebar still present but content uses off-white surface); Dashboard/Schedule use the dark admin style.

## Data model & mocks

TypeScript interfaces for: User, Subject, Term, Chapter, Lesson, LessonMaterial, Student, Attendance — camelCase, matching JPA shape.

Mock seed:

- 5 subjects (Artificial Intelligence, Computer Networks,Operating Systems, Basics of Data Science, Competitive programming) each with accent color + icon
- 3 terms per subject
- 5 chapters per term, **including a deliberate duplicate `unitNumber` across two terms of the same subject** (e.g. Math/Term 1/Unit 3 = "Fractions", Math/Term 2/Unit 3 = "Trigonometry basics") — chapters keyed by `(termId, unitNumber)` everywhere
- Multiple lessons per chapter spanning SCHEDULED / COMPLETED / CANCELLED
- Lesson materials of all three types
- 20 students with their details
- Attendance history across past lessons
- Two demo users: `teacher@demo.io` / `student@demo.io` (any password)

## Service layer

`src/services/` — one file per entity (`subjects.ts`, `terms.ts`, `chapters.ts`, `lessons.ts`, `materials.ts`, `attendance.ts`, `students.ts`, `auth.ts`, `dashboard.ts`), each function returns a Promise and internally reads from the mock store; the real endpoint URL is written as a comment/const so the swap is trivial.

## UI features

- **Login** — email/password, remember-me, mock JWT stored in localStorage.
- **Dashboard (Teacher)** — welcome banner + highlight card (violet gradient), stat cards (present/absent today, upcoming lessons count, per-subject completion progress), leaderboard, Recharts donut (lesson statuses), Recharts line (attendance trend with term tabs), Today's Schedule with inline Take-Attendance button.
- **Dashboard (Student)** — welcome, My Attendance %, Next Lesson, upcoming lessons list.
- **Subjects / Terms / Chapters** — breadcrumbs, card grids, teacher-only Add buttons + modals.
- **Lessons page** — two-pane: left = collapsible Scheduled/Completed/Cancelled groups; right = detail panel with materials, teacher actions (mark complete/cancel, edit notes, add material, Take Attendance modal with P/A/L/E toggles for all students), student read-only view with own attendance status.
- **Schedule** — scrollable day chips, weekly/monthly toggle, pastel subject-tinted lesson cards, countdown badge.
- **Students** (teacher) — sortable/paginated table + detail page with full attendance history.
- **Settings** — profile edit + notification stub + light/dark toggle (also in sidebar footer).

## Design system

Semantic tokens in `src/styles.css` (oklch): dark surface (#14141C), light lavender (#F5F6FB), one indigo/violet accent used consistently, pastel rotation (blue/yellow/pink/mint) as tokens for subject tinting, present/absent green/red. Bold/large headings, Lucide icons, rounded cards with soft shadows. Light/dark theme via CSS variables + `.dark` class.

## Out of scope (per your spec)

Activity feed, payments, real email, real-time chat, multi-classroom.

---

Scope is large — this will land as one substantial build. Approve and I'll implement.