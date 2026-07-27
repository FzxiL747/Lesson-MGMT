import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AppShell, Breadcrumbs, PageHeader } from "../components/AppShell";
import { getSubject } from "../services/subjects";
import { getTerm } from "../services/terms";
import { getChaptersByTerm, createChapter } from "../services/chapters";
import { useAuth } from "../lib/auth-context";
import { Plus, ArrowRight, X } from "lucide-react";
import { ErrorBanner, GridSkeleton } from "./_app.subjects.index";

export const Route = createFileRoute("/_app/subjects/$subjectId/terms/$termId/")({
  head: () => ({
    meta: [
      { title: "Chapters — Lesson-management" },
      { name: "description", content: "Chapters (units) inside this term." },
      { property: "og:title", content: "Chapters — Lesson-management" },
      { property: "og:description", content: "Chapters (units) inside this term." },
    ],
  }),
  component: ChaptersPage,
});

function ChaptersPage() {
  const { subjectId, termId } = Route.useParams();
  const sid = Number(subjectId), tid = Number(termId);
  const { isTeacher } = useAuth();

  const subjectQ = useQuery({ queryKey: ["subject", sid], queryFn: () => getSubject(sid) });
  const termQ    = useQuery({ queryKey: ["term", tid], queryFn: () => getTerm(tid) });
  const chQ      = useQuery({ queryKey: ["chapters", tid], queryFn: () => getChaptersByTerm(tid) });

  return (
    <AppShell variant="light">
      <div className="p-6 md:p-10">
        <Breadcrumbs items={[
          { label: "Subjects", to: "/subjects" },
          { label: subjectQ.data?.name ?? "Subject", to: "/subjects/$subjectId", params: { subjectId } },
          { label: termQ.data?.name ?? "Term" },
        ]} />
        <PageHeader
          title={
            <span>
              <span className="text-foreground">{subjectQ.data?.name ?? "…"}</span>
              <span className="mx-2 font-light text-muted-foreground">/</span>
              <span className="font-semibold text-primary">{termQ.data?.name ?? "…"}</span>
            </span>
          }
          subtitle="Select a chapter to view lessons."
          right={isTeacher ? <AddChapterButton termId={tid} /> : null}
        />

        {chQ.isLoading && <GridSkeleton />}
        {chQ.error && <ErrorBanner msg={(chQ.error as Error).message} />}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {chQ.data?.map((c) => (
            // NOTE: Chapters are scoped to (termId, unitNumber). We link by
            // chapter.id (unique globally); unitNumber is never used as a key.
            <Link
              key={c.id}
              to="/subjects/$subjectId/terms/$termId/chapters/$chapterId"
              params={{ subjectId, termId, chapterId: String(c.id) }}
              className="card-elev p-5 transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-base font-bold text-accent-foreground">
                  {c.unitNumber}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Unit {c.unitNumber}
                  </div>
                  <h3 className="text-base font-bold">{c.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                View lessons <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export function AddChapterButton({ termId }: { termId: number }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [unit, setUnit] = useState(1);
  
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: () => createChapter(termId, { title, description: desc, unitNumber: unit }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chapters", termId] });
      setOpen(false);
      setTitle("");
      setDesc("");
      setUnit(unit + 1);
    }
  });

  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
        <Plus className="h-4 w-4" /> Add Chapter
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Add Chapter</h2>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-muted"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-4 text-left">
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Title</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-input bg-surface p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="e.g. Introduction" />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Description</span>
                <input value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded-xl border border-input bg-surface p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="e.g. Basics of the topic" />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Unit Number</span>
                <input type="number" value={unit} onChange={(e) => setUnit(Number(e.target.value))} className="w-full rounded-xl border border-input bg-surface p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" min={1} />
              </label>
              <button
                onClick={() => mut.mutate()}
                disabled={mut.isPending || !title}
                className="mt-6 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {mut.isPending ? "Adding..." : "Add Chapter"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
