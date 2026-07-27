import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { AppShell, PageHeader, pastelClass } from "../components/AppShell";
import { SubjectIcon } from "../components/SubjectIcon";
import { getLessonsInRange } from "../services/lessons";
import { getSubjects } from "../services/subjects";
import { getChaptersByTerm } from "../services/chapters";

export const Route = createFileRoute("/_app/schedule")({
  head: () => ({
    meta: [
      { title: "Schedule — Lesson-management" },
      { name: "description", content: "Cross-subject calendar of lessons." },
      { property: "og:title", content: "Schedule — Lesson-management" },
      { property: "og:description", content: "Cross-subject calendar of lessons." },
    ],
  }),
  component: SchedulePage,
});

function iso(d: Date) { return d.toISOString().slice(0, 10); }

function SchedulePage() {
  const [selected, setSelected] = useState(iso(new Date()));

  const days = useMemo(() => {
    const arr: string[] = [];
    for (let i = -3; i <= 10; i++) {
      const d = new Date(); d.setDate(d.getDate() + i);
      arr.push(iso(d));
    }
    return arr;
  }, []);

  const from = days[0], to = days[days.length - 1];
  const lessonsQ = useQuery({ queryKey: ["lessons-range", from, to], queryFn: () => getLessonsInRange(from, to) });
  const subjectsQ = useQuery({ queryKey: ["subjects"], queryFn: getSubjects });

  const chaptersQ = useQuery({
    queryKey: ["all-chapters"],
    queryFn: async () => {
      if (!subjectsQ.data) return [];
      const all: Array<{ chapterId: number; subjectId: number; termId: number }> = [];
      for (const s of subjectsQ.data) {
        const termsMod = await import("../services/terms");
        const terms = await termsMod.getTermsBySubject(s.id);
        for (const t of terms) {
          const chs = await getChaptersByTerm(t.id);
          chs.forEach((c) => all.push({ chapterId: c.id, subjectId: s.id, termId: t.id }));
        }
      }
      return all;
    },
    enabled: !!subjectsQ.data,
  });

  const subjectMap = useMemo(() => new Map(subjectsQ.data?.map((s) => [s.id, s])), [subjectsQ.data]);
  const chapterToMeta = useMemo(() => {
    const map = new Map<number, { subjectId: number; termId: number }>();
    chaptersQ.data?.forEach((x) => map.set(x.chapterId, { subjectId: x.subjectId, termId: x.termId }));
    return map;
  }, [chaptersQ.data]);

  const today = iso(new Date());
  const forDay = useMemo(() => (lessonsQ.data ?? []).filter((l) => l.date === selected), [lessonsQ.data, selected]);

  // Group lessons by subject so there is ONE card per subject on the selected day
  const subjectGroups = useMemo(() => {
    const map = new Map<string, {
      subjectId: number;
      termId: number;
      subjectName: string;
      subjectColor: string;
      icon?: string;
      lessons: Array<any>;
    }>();

    for (const l of forDay) {
      const meta = chapterToMeta.get(l.chapterId);
      const subId = l.subjectId ?? meta?.subjectId ?? 1;
      const tId = l.termId ?? meta?.termId ?? 1;
      const sObj = subjectMap.get(subId);
      const sName = l.subjectName && l.subjectName !== "—" ? l.subjectName : (sObj?.name ?? "Subject");
      const color = l.subjectColor ?? sObj?.accentColor ?? "blue";
      const icon = sObj?.icon;

      const key = `${subId}-${sName}`;
      if (!map.has(key)) {
        map.set(key, {
          subjectId: subId,
          termId: tId,
          subjectName: sName,
          subjectColor: color,
          icon,
          lessons: [],
        });
      }
      map.get(key)!.lessons.push(l);
    }

    // Sort lessons inside each group by startTime
    const groups = Array.from(map.values());
    groups.forEach((g) => {
      g.lessons.sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
    });

    return groups;
  }, [forDay, chapterToMeta, subjectMap]);

  return (
    <AppShell variant="dark">
      <div className="p-6 md:p-8">
        <PageHeader
          title="Schedule"
          subtitle="Every lesson across every subject, grouped by subject."
        />

        {/* Day strip */}
        <div className="mb-6 -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
          {days.map((d) => {
            const date = new Date(d);
            const isToday = d === today;
            const isSelected = d === selected;
            return (
              <button
                key={d}
                onClick={() => setSelected(d)}
                className={`flex min-w-[64px] flex-col items-center rounded-2xl px-3 py-2 text-xs font-medium transition ${
                  isSelected ? "bg-primary text-primary-foreground shadow-lg" :
                  isToday ? "bg-accent text-accent-foreground" :
                  "bg-muted text-muted-foreground hover:bg-accent"
                }`}
              >
                <span className="uppercase opacity-70">{date.toLocaleDateString(undefined, { weekday: "short" })}</span>
                <span className="text-lg font-bold">{date.getDate()}</span>
              </button>
            );
          })}
        </div>

        <h2 className="mb-4 text-xl font-bold">
          {new Date(selected).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </h2>

        {lessonsQ.isLoading && <div className="h-32 animate-pulse rounded-2xl bg-muted" />}
        {subjectGroups.length === 0 && !lessonsQ.isLoading && (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            No lessons scheduled on this day.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {subjectGroups.map((group) => (
            <div
              key={group.subjectId + group.subjectName}
              className={`flex flex-col justify-between rounded-3xl border border-border/40 p-5 shadow-sm transition hover:shadow-md ${pastelClass[group.subjectColor] ?? "bg-card"}`}
            >
              <div>
                {/* Subject Header */}
                <div className="mb-3.5 flex items-center justify-between border-b border-foreground/10 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-9 w-9 place-items-center rounded-full bg-background/80 shadow-xs">
                      <SubjectIcon icon={group.icon} className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base tracking-tight text-foreground">{group.subjectName}</h3>
                      <span className="text-xs font-medium text-muted-foreground opacity-80">
                        {group.lessons.length} {group.lessons.length === 1 ? "lesson" : "lessons"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Lessons List for this Subject */}
                <div className="space-y-2.5">
                  {group.lessons.map((l) => {
                    const countdown = countdownTo(l.date, l.startTime);
                    return (
                      <Link
                        key={l.id}
                        to="/subjects/$subjectId/terms/$termId/chapters/$chapterId"
                        params={{
                          subjectId: String(group.subjectId),
                          termId: String(l.termId ?? group.termId),
                          chapterId: String(l.chapterId),
                        }}
                        className="group flex flex-col rounded-2xl bg-background/80 p-3 shadow-xs transition hover:bg-background hover:shadow-md"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-primary font-bold">{l.startTime} – {l.endTime}</span>
                          <div className="flex items-center gap-1.5">
                            {countdown && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                {countdown}
                              </span>
                            )}
                            <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold ${
                              l.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" :
                              l.status === "CANCELLED" ? "bg-rose-100 text-rose-700" :
                              "bg-sky-100 text-sky-700"
                            }`}>
                              {l.status}
                            </span>
                          </div>
                        </div>
                        <div className="mt-1.5 font-medium text-sm text-foreground transition-colors group-hover:text-primary">
                          {l.topic}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function countdownTo(date: string, time: string): string | null {
  const target = new Date(`${date}T${time}:00`);
  const diff = target.getTime() - Date.now();
  if (diff <= 0 || diff > 1000 * 60 * 60) return null;
  const mins = Math.round(diff / 60000);
  return `${mins}m to start`;
}
