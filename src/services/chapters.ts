import type { Chapter } from "../lib/types";
import { apiFetch, USE_MOCKS, delay } from "../lib/api-client";
import { store } from "../lib/mock-data";

// Chapters are scoped to a term — same unitNumber may exist under different
// terms of the same subject. Never dedupe by unitNumber alone.
export async function getChaptersByTerm(termId: number): Promise<Chapter[]> {
  if (!USE_MOCKS) return apiFetch(`/terms/${termId}/chapters`);
  await delay();
  return store.chapters.filter((c) => c.termId === termId).sort((a, b) => a.unitNumber - b.unitNumber);
}
export async function getChapter(id: number): Promise<Chapter> {
  if (!USE_MOCKS) return apiFetch(`/chapters/${id}`);
  await delay(60);
  const c = store.chapters.find((x) => x.id === id);
  if (!c) throw new Error("Chapter not found");
  return c;
}
export async function createChapter(termId: number, input: Omit<Chapter, "id" | "termId">): Promise<Chapter> {
  if (!USE_MOCKS) return apiFetch(`/terms/${termId}/chapters`, { method: "POST", body: JSON.stringify(input) });
  await delay();
  const c: Chapter = { ...input, id: Date.now(), termId };
  store.chapters.push(c);
  return c;
}
