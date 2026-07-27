import type { Term } from "../lib/types";
import { apiFetch, USE_MOCKS, delay } from "../lib/api-client";
import { store } from "../lib/mock-data";

export async function getTermsBySubject(subjectId: number): Promise<Term[]> {
  if (!USE_MOCKS) return apiFetch(`/subjects/${subjectId}/terms`);
  await delay();
  return store.terms.filter((t) => t.subjectId === subjectId).sort((a, b) => a.order - b.order);
}
export async function getTerm(id: number): Promise<Term> {
  if (!USE_MOCKS) return apiFetch(`/terms/${id}`);
  await delay(60);
  const t = store.terms.find((x) => x.id === id);
  if (!t) throw new Error("Term not found");
  return t;
}
export async function createTerm(subjectId: number, input: Omit<Term, "id" | "subjectId">): Promise<Term> {
  if (!USE_MOCKS) return apiFetch(`/subjects/${subjectId}/terms`, { method: "POST", body: JSON.stringify(input) });
  await delay();
  const t: Term = { ...input, id: Date.now(), subjectId };
  store.terms.push(t);
  return t;
}
