// Auth service. Mock signs any password; issues a fake JWT (base64 payload).
// Endpoints match Spring Boot: POST /api/auth/login, GET /api/users/me.

import type { User } from "../lib/types";
import { apiFetch, USE_MOCKS, delay, getToken } from "../lib/api-client";
import { users } from "../lib/mock-data";

function fakeJwt(userId: number) {
  const payload = btoa(JSON.stringify({ sub: userId, iat: Date.now() }));
  return `mock.${payload}.sig`;
}
function decodeUserId(token: string): number | null {
  try {
    const [, payload] = token.split(".");
    return JSON.parse(atob(payload)).sub;
  } catch { return null; }
}

// POST /api/auth/login
export async function login(email: string, password: string): Promise<{ user: User; token: string }> {
  if (!USE_MOCKS) {
    return apiFetch("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  }
  await delay();
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) throw new Error("No account found with that email address.");
  if (user.password !== password) throw new Error("Incorrect password. Please try again.");
  return { user, token: fakeJwt(user.id) };
}

// GET /api/users/me
export async function getMe(): Promise<User> {
  if (!USE_MOCKS) return apiFetch("/users/me");
  await delay(40);
  const t = getToken();
  const id = t ? decodeUserId(t) : null;
  const u = users.find((x) => x.id === id);
  if (!u) throw new Error("Not authenticated");
  return u;
}

// PUT /api/users/me
export async function updateProfile(input: { fullName: string; phone: string }): Promise<User> {
  if (!USE_MOCKS) {
    return apiFetch("/users/me", { method: "PUT", body: JSON.stringify(input) });
  }
  await delay();
  const t = getToken();
  const id = t ? decodeUserId(t) : null;
  const u = users.find((x) => x.id === id);
  if (!u) throw new Error("Not authenticated");
  
  u.fullName = input.fullName;
  u.phone = input.phone;
  return u;
}
