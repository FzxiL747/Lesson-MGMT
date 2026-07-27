// Domain types — camelCase, mirror future Spring Boot JPA entities 1:1.

export type Role = "TEACHER" | "STUDENT";

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  phone?: string;
  password?: string;
  createdAt: string;
}

export interface Subject {
  id: number;
  name: string;
  icon: string; // emoji / lucide identifier
  accentColor: string; // token name: blue|yellow|pink|mint|lavender
  description: string;
}

export interface Term {
  id: number;
  subjectId: number;
  name: string;
  order: number;
}

export interface Chapter {
  id: number;
  termId: number;
  unitNumber: number; // unique within term only
  title: string;
  description: string;
}

export type LessonStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED";

export interface Lesson {
  id: number;
  chapterId: number;
  date: string;       // ISO yyyy-mm-dd
  startTime: string;  // HH:mm
  endTime: string;    // HH:mm
  topic: string;
  notes: string;
  status: LessonStatus;
}

export type MaterialType = "NOTE" | "ASSIGNMENT" | "RESOURCE";

export interface LessonMaterial {
  id: number;
  lessonId: number;
  type: MaterialType;
  title: string;
  content: string;
}

export interface Student {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  guardianName: string;
  guardianContact: string;
  dateOfBirth: string;
  enrollmentDate: string;
}

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

export interface Attendance {
  id: number;
  lessonId: number;
  studentId: number;
  status: AttendanceStatus;
  remarks?: string;
}

// Dashboard summary is role-aware from the backend.
export interface TeacherDashboardSummary {
  role: "TEACHER";
  teacherName: string;
  highlight: { subjectName: string; termName: string; unitNumber: number; presentCount: number; subjectId: number; termId: number; chapterId: number };
  todayPresent: number;
  todayAbsent: number;
  upcomingLessons: number;
  subjectProgress: Array<{ subjectId: number; subjectName: string; completed: number; total: number }>;
  leaderboard: Array<{ studentId: number; name: string; attendanceRate: number }>;
  lessonStatusBreakdown: { scheduled: number; completed: number; cancelled: number };
  attendanceTrend: Array<{ month: string; rate: number }>;
  todaySchedule: Array<Lesson & { subjectName: string; subjectColor: string; subjectId: number | null; termId: number | null }>;
}

export interface StudentDashboardSummary {
  role: "STUDENT";
  studentName: string;
  attendancePercent: number;
  nextLesson: (Lesson & { subjectName: string; subjectColor: string; subjectId: number | null; termId: number | null }) | null;
  upcoming: Array<Lesson & { subjectName: string; subjectColor: string; subjectId: number | null; termId: number | null }>;
}

export type DashboardSummary = TeacherDashboardSummary | StudentDashboardSummary;
