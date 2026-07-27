import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GraduationCap, Loader2, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../lib/auth-context";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Lesson-management" },
      { name: "description", content: "Sign in as a teacher or student." },
      { property: "og:title", content: "Sign in — Lesson-management" },
      { property: "og:description", content: "Sign in as a teacher or student." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("teacher@demo.io");
  const [password, setPassword] = useState("teachpass@123");
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [roleMode, setRoleMode] = useState<"TEACHER" | "STUDENT">("TEACHER");
  const [showPassword, setShowPassword] = useState(false);

  const handleRoleChange = (r: "TEACHER" | "STUDENT") => {
    setRoleMode(r);
    setEmail(r === "TEACHER" ? "teacher@demo.io" : "student@demo.io");
    setPassword(r === "TEACHER" ? "teachpass@123" : "studpass@123");
    setErr(null);
  };

  useEffect(() => {
    if (isAuthenticated) navigate({ to: "/dashboard", replace: true });
  }, [isAuthenticated, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null); setBusy(true);
    try {
      await login(email, password);
      navigate({ to: "/dashboard", replace: true });
    } catch (e: any) {
      setErr(e?.message ?? "Sign-in failed");
    } finally { setBusy(false); }
  };

  return (
    <div className="grid min-h-screen bg-background md:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden overflow-hidden bg-sidebar p-10 text-sidebar-foreground md:flex md:flex-col md:justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-sidebar-active text-sidebar-active-foreground">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="text-lg font-bold">Lesson·Mgmt</div>
        </div>
        <div>
          <h2 className="text-3xl font-bold leading-tight md:text-4xl">
            One classroom.<br /> Every subject, term, and lesson.
          </h2>
          <p className="mt-3 max-w-md text-sm text-sidebar-muted">
            Teachers organise the syllabus and take attendance. Students browse
            and follow along. Structured for a Spring Boot backend.
          </p>
        </div>
        <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-sidebar-active/40 blur-3xl" />
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 md:p-10">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <div className="flex gap-1 rounded-xl bg-muted p-1">
            <button
              type="button"
              onClick={() => handleRoleChange("TEACHER")}
              className={`flex-1 rounded-lg py-1.5 text-sm font-semibold transition-colors ${roleMode === "TEACHER" ? "bg-surface shadow-sm text-foreground" : "text-muted-foreground hover:bg-muted-foreground/10"}`}
            >
              Teacher
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange("STUDENT")}
              className={`flex-1 rounded-lg py-1.5 text-sm font-semibold transition-colors ${roleMode === "STUDENT" ? "bg-surface shadow-sm text-foreground" : "text-muted-foreground hover:bg-muted-foreground/10"}`}
            >
              Student
            </button>
          </div>

          <div>
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in to your classroom
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Email</span>
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-input bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Password</span>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-input bg-surface px-3 py-2.5 pr-10 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Remember me
            </label>
            <a href="#" onClick={(e) => e.preventDefault()} className="font-medium text-primary hover:underline">Forgot password?</a>
          </div>

          {err && <div className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{err}</div>}

          <button
            type="submit" disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
