import type { Subject } from "../lib/types";
import { apiFetch, USE_MOCKS, delay } from "../lib/api-client";
import { store } from "../lib/mock-data";

export async function getSubjects(): Promise<Subject[]> {
  if (!USE_MOCKS) return apiFetch("/subjects");
  await delay(); return [...store.subjects];
}
export async function getSubject(id: number): Promise<Subject> {
  if (!USE_MOCKS) return apiFetch(`/subjects/${id}`);
  await delay(60);
  const s = store.subjects.find((x) => x.id === id);
  if (!s) throw new Error("Subject not found");
  return s;
}
export async function createSubject(input: Omit<Subject, "id">): Promise<Subject> {
  if (!USE_MOCKS) return apiFetch("/subjects", { method: "POST", body: JSON.stringify(input) });
  await delay();
  const s: Subject = { ...input, id: Date.now() };
  store.subjects.push(s);
  return s;
}
