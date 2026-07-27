import type { Attendance, AttendanceStatus } from "../lib/types";
import { apiFetch, USE_MOCKS, delay } from "../lib/api-client";
import { store } from "../lib/mock-data";

export async function getAttendanceForLesson(lessonId: number): Promise<Attendance[]> {
  if (!USE_MOCKS) return apiFetch(`/lessons/${lessonId}/attendance`);
  await delay();
  return store.attendance.filter((a) => a.lessonId === lessonId);
}

// Bulk submit: replaces attendance for the lesson.
export async function submitAttendance(
  lessonId: number,
  rows: Array<{ studentId: number; status: AttendanceStatus; remarks?: string }>,
): Promise<Attendance[]> {
  if (!USE_MOCKS) return apiFetch(`/lessons/${lessonId}/attendance`, { method: "POST", body: JSON.stringify(rows) });
  await delay();
  // clear existing
  for (let i = store.attendance.length - 1; i >= 0; i--) {
    if (store.attendance[i].lessonId === lessonId) store.attendance.splice(i, 1);
  }
  const created = rows.map((r, i) => ({ id: Date.now() + i, lessonId, ...r } as Attendance));
  store.attendance.push(...created);
  return created;
}
