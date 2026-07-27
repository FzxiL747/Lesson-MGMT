import type { Student, Attendance } from "../lib/types";
import { apiFetch, USE_MOCKS, delay } from "../lib/api-client";
import { store } from "../lib/mock-data";

export async function getStudents(): Promise<Student[]> {
  if (!USE_MOCKS) return apiFetch("/students");
  await delay(); return [...store.students];
}
export async function getStudent(id: number): Promise<Student> {
  if (!USE_MOCKS) return apiFetch(`/students/${id}`);
  await delay(60);
  const s = store.students.find((x) => x.id === id);
  if (!s) throw new Error("Student not found");
  return s;
}
export async function getStudentAttendance(id: number): Promise<(Attendance & { lessonDate?: string; lessonTopic?: string })[]> {
  if (!USE_MOCKS) return apiFetch(`/students/${id}/attendance`);
  await delay();
  return store.attendance
    .filter((a) => a.studentId === id)
    .map((a) => {
      const l = store.lessons.find((x) => x.id === a.lessonId);
      return { ...a, lessonDate: l?.date, lessonTopic: l?.topic };
    });
}
export async function getStudentByUserId(userId: number): Promise<Student | undefined> {
  await delay(20);
  return store.students.find((s) => s.userId === userId);
}
