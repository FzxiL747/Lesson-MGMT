import type { LessonMaterial } from "../lib/types";
import { apiFetch, USE_MOCKS, delay } from "../lib/api-client";
import { store } from "../lib/mock-data";

export async function getMaterialsByLesson(lessonId: number): Promise<LessonMaterial[]> {
  if (!USE_MOCKS) return apiFetch(`/lessons/${lessonId}/materials`);
  await delay();
  return store.materials.filter((m) => m.lessonId === lessonId);
}
export async function addMaterial(lessonId: number, input: Omit<LessonMaterial, "id" | "lessonId">): Promise<LessonMaterial> {
  if (!USE_MOCKS) return apiFetch(`/lessons/${lessonId}/materials`, { method: "POST", body: JSON.stringify(input) });
  await delay();
  const m: LessonMaterial = { ...input, id: Date.now(), lessonId };
  store.materials.push(m);
  return m;
}

export async function deleteMaterial(id: number): Promise<void> {
  if (!USE_MOCKS) return apiFetch(`/materials/${id}`, { method: "DELETE" });
  await delay();
  store.materials = store.materials.filter((m) => m.id !== id);
}
