import type { Lesson, LessonStatus } from "../lib/types";
import { apiFetch, USE_MOCKS, delay } from "../lib/api-client";
import { store } from "../lib/mock-data";

export async function getLessonsByChapter(chapterId: number): Promise<Lesson[]> {
  if (!USE_MOCKS) return apiFetch(`/chapters/${chapterId}/lessons`);
  await delay();
  return store.lessons.filter((l) => l.chapterId === chapterId)
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
}
export async function getLesson(id: number): Promise<Lesson> {
  if (!USE_MOCKS) return apiFetch(`/lessons/${id}`);
  await delay(60);
  const l = store.lessons.find((x) => x.id === id);
  if (!l) throw new Error("Lesson not found");
  return l;
}
export async function updateLessonStatus(id: number, status: LessonStatus): Promise<Lesson> {
  if (!USE_MOCKS) return apiFetch(`/lessons/${id}`, { method: "PUT", body: JSON.stringify({ status }) });
  await delay();
  const l = store.lessons.find((x) => x.id === id);
  if (!l) throw new Error("Lesson not found");
  l.status = status;
  return l;
}
export async function updateLessonNotes(id: number, notes: string): Promise<Lesson> {
  if (!USE_MOCKS) return apiFetch(`/lessons/${id}`, { method: "PUT", body: JSON.stringify({ notes }) });
  await delay();
  const l = store.lessons.find((x) => x.id === id);
  if (!l) throw new Error("Lesson not found");
  l.notes = notes;
  return l;
}
export async function createLesson(chapterId: number, input: Omit<Lesson, "id" | "chapterId">): Promise<Lesson> {
  if (!USE_MOCKS) return apiFetch(`/chapters/${chapterId}/lessons`, { method: "POST", body: JSON.stringify(input) });
  await delay();
  const l: Lesson = { ...input, id: Date.now(), chapterId };
  store.lessons.push(l);
  return l;
}

export async function deleteLesson(id: number): Promise<void> {
  if (!USE_MOCKS) return apiFetch(`/lessons/${id}`, { method: "DELETE" });
  await delay();
  const idx = store.lessons.findIndex((x) => x.id === id);
  if (idx !== -1) {
    store.lessons.splice(idx, 1);
  }
}

// Cross-subject calendar
export async function getLessonsInRange(from: string, to: string): Promise<Lesson[]> {
  if (!USE_MOCKS) return apiFetch(`/lessons?from=${from}&to=${to}`);
  await delay();
  return store.lessons.filter((l) => l.date >= from && l.date <= to)
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
}
