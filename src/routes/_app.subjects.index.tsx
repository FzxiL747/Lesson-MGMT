import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AppShell, PageHeader } from "../components/AppShell";
import { getSubjects, createSubject } from "../services/subjects";
import { useAuth } from "../lib/auth-context";
import { Plus, ArrowRight, X } from "lucide-react";
import { SubjectIcon } from "../components/SubjectIcon";

const ACCENT_BORDER: Record<string, string> = {
  blue:     "border-l-sky-400",
  yellow:   "border-l-amber-400",
  pink:     "border-l-rose-400",
  mint:     "border-l-emerald-400",
  lavender: "border-l-violet-400",
};
const ACCENT_BADGE: Record<string, string> = {
  blue:     "bg-sky-100 text-sky-700",
  yellow:   "bg-amber-100 text-amber-700",
  pink:     "bg-rose-100 text-rose-700",
  mint:     "bg-emerald-100 text-emerald-700",
  lavender: "bg-violet-100 text-violet-700",
};

export const Route = createFileRoute("/_app/subjects/")({
  head: () => ({
    meta: [
      { title: "Subjects — Lesson-management" },
      { name: "description", content: "All subjects offered in this classroom." },
      { property: "og:title", content: "Subjects — Lesson-management" },
      { property: "og:description", content: "All subjects offered in this classroom." },
    ],
  }),
  component: SubjectsPage,
});

function SubjectsPage() {
  const { isTeacher } = useAuth();
  const { data, isLoading, error } = useQuery({ queryKey: ["subjects"], queryFn: getSubjects });

  return (
    <AppShell variant="light">
      <div className="p-6 md:p-10">
        <PageHeader
          title="Subjects"
          subtitle="Browse the classroom syllabus. Choose a subject to see its terms."
          right={isTeacher ? <AddSubjectButton /> : null}
        />

        {isLoading && <GridSkeleton />}
        {error && <ErrorBanner msg={(error as Error).message} />}
        {data && data.length === 0 && <EmptyState msg="No subjects yet." />}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.map((s) => (
            <Link
              key={s.id}
              to="/subjects/$subjectId"
              params={{ subjectId: String(s.id) }}
              className={`card-elev border-l-4 ${ACCENT_BORDER[s.accentColor] ?? "border-l-primary"} p-5 transition-transform hover:-translate-y-0.5`}
            >
              <div className="flex items-start gap-3">
                <span className={`grid h-11 w-11 place-items-center rounded-full ${ACCENT_BADGE[s.accentColor] ?? "bg-accent text-accent-foreground"}`}>
                  <SubjectIcon icon={s.icon} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-bold">{s.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.description}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                View terms <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
      ))}
    </div>
  );
}
export function ErrorBanner({ msg }: { msg: string }) {
  return <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">Error: {msg}</div>;
}
export function EmptyState({ msg }: { msg: string }) {
  return (
    <div className="card-elev grid place-items-center p-10 text-center text-sm text-muted-foreground">
      {msg}
    </div>
  );
}

function AddSubjectButton() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("📚");
  const [accentColor, setAccentColor] = useState("blue");
  
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: () => createSubject({ name, description, icon, accentColor }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subjects"] });
      setOpen(false);
      setName(""); setDescription(""); setIcon("📚"); setAccentColor("blue");
    }
  });

  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
        <Plus className="h-4 w-4" /> Add Subject
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Add Subject</h2>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-muted"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-4 text-left">
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Name</span>
                <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-input bg-surface p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="e.g. Mathematics" />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Description</span>
                <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-input bg-surface p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="e.g. Core curriculum math" />
              </label>
              <div className="flex gap-4">
                <label className="block text-sm flex-1">
                  <span className="mb-1 block font-medium">Icon (Emoji)</span>
                  <input value={icon} onChange={(e) => setIcon(e.target.value)} className="w-full rounded-xl border border-input bg-surface p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
                </label>
                <label className="block text-sm flex-1">
                  <span className="mb-1 block font-medium">Color</span>
                  <select value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-full rounded-xl border border-input bg-surface p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                    <option value="blue">Blue</option>
                    <option value="yellow">Yellow</option>
                    <option value="pink">Pink</option>
                    <option value="mint">Mint</option>
                    <option value="lavender">Lavender</option>
                  </select>
                </label>
              </div>
              <button
                onClick={() => mut.mutate()}
                disabled={mut.isPending || !name}
                className="mt-6 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {mut.isPending ? "Adding..." : "Add Subject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
