import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { TeacherDashboardSummary, StudentDashboardSummary } from "../lib/types";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { AppShell, pastelClass } from "../components/AppShell";
import { useAuth } from "../lib/auth-context";
import { getDashboardSummary } from "../services/dashboard";
import { ArrowRight, CalendarClock, Users2, TrendingUp, ClipboardCheck, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Lesson-management" },
      { name: "description", content: "Attendance overview, subject progress, and today's schedule." },
      { property: "og:title", content: "Dashboard — Lesson-management" },
      { property: "og:description", content: "Attendance overview, subject progress, and today's schedule." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user, role } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard", role, user?.id],
    queryFn: () => getDashboardSummary(role!, user!.id),
    enabled: !!user,
  });

  return (
    <AppShell variant="dark">
      <div className="p-6 md:p-8">
        {isLoading && <SkeletonBlock />}
        {error && <ErrorBlock message={(error as Error).message} />}
        {data?.role === "TEACHER" && <TeacherDashboard d={data as TeacherDashboardSummary} />}
        {data?.role === "STUDENT" && <StudentDashboard data={data as StudentDashboardSummary} />}
      </div>
    </AppShell>
  );
}

function SkeletonBlock() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-32 rounded-3xl bg-muted" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="h-32 rounded-2xl bg-muted" />
        <div className="h-32 rounded-2xl bg-muted" />
        <div className="h-32 rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
function ErrorBlock({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
      Could not load dashboard: {message}
    </div>
  );
}

function TeacherDashboard({ d }: { d: TeacherDashboardSummary }) {
  const [trendFilter, setTrendFilter] = useState("All");

  const filteredTrend = d.attendanceTrend.slice(
    trendFilter === "Term 1" ? 0 : trendFilter === "Term 2" ? 3 : 0,
    trendFilter === "Term 1" ? 3 : trendFilter === "Term 2" ? 6 : 6
  );

  const donutData = [
    { name: "Scheduled", value: d.lessonStatusBreakdown.scheduled, color: "var(--color-chart-1)" },
    { name: "Completed", value: d.lessonStatusBreakdown.completed, color: "var(--color-chart-2)" },
    { name: "Cancelled", value: d.lessonStatusBreakdown.cancelled, color: "var(--color-chart-4)" },
  ];

  return (
    <div className="space-y-6">
      {/* Highlight banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-accent p-6 text-primary-foreground shadow-lg md:p-8">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-1 flex items-center gap-2 text-xs font-medium uppercase tracking-wider opacity-80">
            <Sparkles className="h-3.5 w-3.5" /> Highlight
          </div>
          <h2 className="text-2xl font-bold md:text-3xl">Welcome back, {d.teacherName}</h2>
          <p className="mt-2 text-sm opacity-90">
            Your <b>{d.highlight.subjectName}</b> · {d.highlight.termName} · Unit {d.highlight.unitNumber}{" "}
            lesson was completed by {d.highlight.presentCount} students.
          </p>
          <div className="mt-4">
            <Link 
              to="/subjects/$subjectId/terms/$termId/chapters/$chapterId"
              params={{ subjectId: String((d.highlight as any).subjectId), termId: String((d.highlight as any).termId), chapterId: String(d.highlight.chapterId) }}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-foreground/15 px-4 py-2.5 font-semibold text-primary-foreground hover:bg-primary-foreground/25"
            >
              Go to Lesson <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-primary-foreground/10 blur-2xl" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left/main column */}
        <div className="space-y-6 xl:col-span-2">
          {/* Stat cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              icon={<ClipboardCheck className="h-4 w-4" />}
              label="Attendance today"
              main={
                <div className="flex items-baseline gap-3">
                  <div className="text-3xl font-bold text-success">{d.todayPresent}</div>
                  <div className="text-sm text-muted-foreground">present</div>
                  <div className="text-3xl font-bold text-destructive">{d.todayAbsent}</div>
                  <div className="text-sm text-muted-foreground">absent</div>
                </div>
              }
            />
            <StatCard
              icon={<CalendarClock className="h-4 w-4" />}
              label="Upcoming lessons"
              main={<div className="text-3xl font-bold">{d.upcomingLessons}</div>}
            />
            <StatCard
              icon={<TrendingUp className="h-4 w-4" />}
              label="Avg attendance rate"
              main={
                <div className="text-3xl font-bold">
                  {Math.round(d.attendanceTrend.reduce((a: number, b: any) => a + b.rate, 0) / Math.max(d.attendanceTrend.length, 1))}%
                </div>
              }
            />
          </div>

          {/* Subject progress */}
          <div className="card-elev p-5">
            <h3 className="mb-4 text-sm font-semibold">Per-subject completion</h3>
            <div className="space-y-3">
              {d.subjectProgress.map((s: any) => {
                const pct = s.total ? Math.round((s.completed / s.total) * 100) : 0;
                return (
                  <div key={s.subjectId}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium">{s.subjectName}</span>
                      <span className="text-muted-foreground">{s.completed}/{s.total} · {pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="card-elev p-5">
              <h3 className="mb-2 text-sm font-semibold">Lesson activities</h3>
              <div className="h-56">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={donutData} innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value" nameKey="name">
                      {donutData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-3 text-xs">
                {donutData.map((x) => (
                  <span key={x.name} className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: x.color }} />
                    {x.name} · {x.value}
                  </span>
                ))}
              </div>
            </div>

            <div className="card-elev p-5">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Attendance trend</h3>
                <div className="flex gap-1 rounded-lg bg-muted p-0.5 text-xs">
                  {["Term 1", "Term 2", "All"].map((v) => (
                    <button
                      key={v}
                      onClick={() => setTrendFilter(v)}
                      className={`rounded-md px-2.5 py-1 ${trendFilter === v ? "bg-surface font-semibold shadow-sm" : "text-muted-foreground"}`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-56">
                <ResponsiveContainer>
                  <LineChart data={filteredTrend}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} domain={[60, 100]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="rate" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div className="card-elev p-5">
            <h3 className="mb-3 text-sm font-semibold flex items-center justify-between gap-2">
              <span className="flex items-center gap-2"><Users2 className="h-4 w-4" /> Leaderboard</span>
              <Link to="/subjects" className="text-xs text-primary font-medium hover:underline">All</Link>
            </h3>
            <ol className="space-y-2">
              {d.leaderboard.map((l: any, i: number) => (
                <li key={l.studentId} className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-muted">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                    {i + 1}
                  </span>
                  <span className="flex-1 truncate text-sm">{l.name}</span>
                  <span className="text-sm font-semibold text-primary">{l.attendanceRate}%</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="card-elev p-5">
            <h3 className="mb-3 text-sm font-semibold">Today's schedule</h3>
            {d.todaySchedule.length === 0 && (
              <p className="text-sm text-muted-foreground">No lessons scheduled.</p>
            )}
            <div className="space-y-2">
              {d.todaySchedule.slice(0, 5).map((l: any) => (
                <div key={l.id} className={`rounded-2xl p-3 ${pastelClass[l.subjectColor] ?? "bg-muted"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold uppercase tracking-wider opacity-70">{l.subjectName}</div>
                      <div className="truncate text-sm font-medium">{l.topic}</div>
                      <div className="text-xs opacity-80">{l.date} · {l.startTime}–{l.endTime}</div>
                    </div>
                    <Link
                      to="/subjects/$subjectId/terms/$termId/chapters/$chapterId"
                      params={{
                        subjectId: String(l.subjectId),
                        termId: String(l.termId),
                        chapterId: String(l.chapterId),
                      }}
                      className="shrink-0 rounded-lg bg-black/10 px-2 py-1 text-xs font-medium hover:bg-black/20"
                    >
                      Take attendance
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, main }: { icon: React.ReactNode; label: string; main: React.ReactNode }) {
  return (
    <div className="card-elev p-5">
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        {icon}<span>{label}</span>
      </div>
      {main}
    </div>
  );
}

function StudentDashboard({ data }: { data: any }) {
  const d = data as import("../lib/types").StudentDashboardSummary;
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-primary to-accent p-6 text-primary-foreground shadow-lg md:p-8">
        <h2 className="text-2xl font-bold md:text-3xl">Hi {d.studentName}</h2>
        <p className="mt-2 text-sm opacity-90">Here's your class at a glance.</p>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="card-elev p-5">
          <div className="text-xs font-medium text-muted-foreground">My attendance</div>
          <div className="mt-1 text-4xl font-bold">{d.attendancePercent}%</div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${d.attendancePercent}%` }} />
          </div>
        </div>
        <div className="card-elev p-5">
          <div className="text-xs font-medium text-muted-foreground">Next lesson</div>
          {d.nextLesson ? (
            <Link 
              to="/subjects/$subjectId/terms/$termId/chapters/$chapterId"
              params={{ subjectId: String((d.nextLesson as any).subjectId), termId: String((d.nextLesson as any).termId), chapterId: String(d.nextLesson.chapterId) }}
              className="block rounded-xl border border-transparent hover:border-primary/20 hover:bg-primary/5 transition p-2 -mx-2 -mb-2"
            >
              <div className="mt-1 text-lg font-bold hover:text-primary">{d.nextLesson.subjectName}</div>
              <div className="text-sm">{d.nextLesson.topic}</div>
              <div className="mt-1 text-xs text-muted-foreground">
                {d.nextLesson.date} · {d.nextLesson.startTime}–{d.nextLesson.endTime}
              </div>
            </Link>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">No upcoming lessons.</p>
          )}
        </div>
      </div>

      <div className="card-elev p-5">
        <h3 className="mb-3 text-sm font-semibold">Upcoming</h3>
        {d.upcoming.length === 0 && <p className="text-sm text-muted-foreground">Nothing scheduled.</p>}
        <div className="space-y-2">
          {d.upcoming.map((l: any) => (
            <Link 
              key={l.id} 
              to="/subjects/$subjectId/terms/$termId/chapters/$chapterId"
              params={{ subjectId: String(l.subjectId), termId: String(l.termId), chapterId: String(l.chapterId) }}
              className={`block rounded-xl p-3 ${pastelClass[l.subjectColor] ?? "bg-muted"} hover:brightness-95 transition`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase opacity-70">{l.subjectName}</div>
                  <div className="text-sm font-medium">{l.topic}</div>
                </div>
                <div className="text-xs opacity-80">{l.date} · {l.startTime}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
