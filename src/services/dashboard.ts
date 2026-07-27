import type {
  DashboardSummary, TeacherDashboardSummary, StudentDashboardSummary, Role,
} from "../lib/types";
import { apiFetch, USE_MOCKS, delay } from "../lib/api-client";
import { store } from "../lib/mock-data";
import { getStudentByUserId } from "./students";

function todayStr() { return new Date().toISOString().slice(0, 10); }

export async function getDashboardSummary(role: Role, userId: number): Promise<DashboardSummary> {
  if (!USE_MOCKS) return apiFetch(`/dashboard/summary`);
  await delay();
  const today = todayStr();
  const subjectOf = (chapterId: number) => {
    const ch = store.chapters.find((c) => c.id === chapterId);
    const term = ch ? store.terms.find((t) => t.id === ch.termId) : undefined;
    const subj = term ? store.subjects.find((s) => s.id === term.subjectId) : undefined;
    return subj;
  };

  if (role === "TEACHER") {
    const todayLessons = store.lessons.filter((l) => l.date === today);
    const todayAttendance = store.attendance.filter((a) =>
      todayLessons.some((l) => l.id === a.lessonId));

    const trendMonths = ["Jan","Feb","Mar","Apr","May","Jun"];
    const trend = trendMonths.map((m, i) => ({ month: m, rate: 78 + ((i * 3) % 15) }));

    const subjectProgress = store.subjects.map((s) => {
      const termIds = store.terms.filter((t) => t.subjectId === s.id).map((t) => t.id);
      const chIds = store.chapters.filter((c) => termIds.includes(c.termId)).map((c) => c.id);
      const subjLessons = store.lessons.filter((l) => chIds.includes(l.chapterId));
      const completed = subjLessons.filter((l) => l.status === "COMPLETED").length;
      return { subjectId: s.id, subjectName: s.name, completed, total: subjLessons.length };
    });

    const leaderboard = store.students.slice(0, 6).map((s) => {
      const own = store.attendance.filter((a) => a.studentId === s.id);
      const present = own.filter((a) => a.status === "PRESENT" || a.status === "LATE").length;
      const rate = own.length ? Math.round((present / own.length) * 100) : 0;
      return { studentId: s.id, name: s.fullName, attendanceRate: rate };
    }).sort((a, b) => b.attendanceRate - a.attendanceRate);

    const scheduleWithMeta = store.lessons
      .filter((l) => l.date === today || (l.status === "SCHEDULED" && l.date >= today))
      .slice(0, 6)
      .map((l) => {
        const ch = store.chapters.find((c) => c.id === l.chapterId);
        const term = ch ? store.terms.find((t) => t.id === ch.termId) : undefined;
        const subj = term ? store.subjects.find((s) => s.id === term.subjectId) : undefined;
        return { 
          ...l, 
          subjectName: subj?.name ?? "—", 
          subjectColor: subj?.accentColor ?? "blue",
          subjectId: subj?.id ?? null,
          termId: term?.id ?? null,
        };
      });

    const highlightLesson = store.lessons.find((l) => l.status === "COMPLETED");
    const highlightChapter = highlightLesson && store.chapters.find((c) => c.id === highlightLesson.chapterId);
    const highlightTerm = highlightChapter && store.terms.find((t) => t.id === highlightChapter.termId);
    const highlightSubject = highlightTerm && store.subjects.find((s) => s.id === highlightTerm.subjectId);

    let presentCount = 0;
    if (highlightLesson) {
      presentCount = store.attendance.filter(
        (a) => a.lessonId === highlightLesson.id && (a.status === "PRESENT" || a.status === "LATE")
      ).length;
    }

    const summary: TeacherDashboardSummary = {
      role: "TEACHER",
      teacherName: store.users.find((u) => u.id === userId)?.fullName ?? "Teacher",
      highlight: {
        subjectName: highlightSubject?.name ?? "Mathematics",
        termName:    highlightTerm?.name ?? "Term 1",
        unitNumber:  highlightChapter?.unitNumber ?? 1,
        presentCount,
        subjectId:   highlightSubject?.id ?? 0,
        termId:      highlightTerm?.id ?? 0,
        chapterId:   highlightChapter?.id ?? 0,
      },
      todayPresent: todayAttendance.filter((a) => a.status === "PRESENT").length,
      todayAbsent:  todayAttendance.filter((a) => a.status === "ABSENT").length,
      upcomingLessons: store.lessons.filter((l) => l.status === "SCHEDULED" && l.date >= today).length,
      subjectProgress,
      leaderboard,
      lessonStatusBreakdown: {
        scheduled: store.lessons.filter((l) => l.status === "SCHEDULED").length,
        completed: store.lessons.filter((l) => l.status === "COMPLETED").length,
        cancelled: store.lessons.filter((l) => l.status === "CANCELLED").length,
      },
      attendanceTrend: trend,
      todaySchedule: scheduleWithMeta,
    };
    return summary;
  }

  // STUDENT
  const student = await getStudentByUserId(userId);
  const own = student ? store.attendance.filter((a) => a.studentId === student.id) : [];
  const present = own.filter((a) => a.status === "PRESENT" || a.status === "LATE").length;
  const pct = own.length ? Math.round((present / own.length) * 100) : 0;

  const upcoming = store.lessons
    .filter((l) => l.status === "SCHEDULED" && l.date >= today)
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
    .slice(0, 6)
    .map((l) => {
      const s = subjectOf(l.chapterId);
      const c = store.chapters.find((x) => x.id === l.chapterId);
      const t = c ? store.terms.find((x) => x.id === c.termId) : undefined;
      return { 
        ...l, 
        subjectName: s?.name ?? "—", 
        subjectColor: s?.accentColor ?? "blue",
        subjectId: s?.id ?? null,
        termId: t?.id ?? null,
      };
    });

  const summary: StudentDashboardSummary = {
    role: "STUDENT",
    studentName: student?.fullName ?? "Student",
    attendancePercent: pct,
    nextLesson: upcoming[0] ?? null,
    upcoming,
  };
  return summary;
}
