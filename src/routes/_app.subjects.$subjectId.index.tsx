import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AppShell, Breadcrumbs, PageHeader } from "../components/AppShell";
import { getSubject } from "../services/subjects";
import { getTermsBySubject, createTerm } from "../services/terms";
import { useAuth } from "../lib/auth-context";
import { Plus, ArrowRight, X } from "lucide-react";
import { ErrorBanner, GridSkeleton } from "./_app.subjects.index";

export const Route = createFileRoute("/_app/subjects/$subjectId/")({
  head: ({ params }) => ({
    meta: [
      { title: `Terms — Lesson-management` },
      { name: "description", content: `Choose a term to view chapters for subject #${params.subjectId}.` },
      { property: "og:title", content: `Terms — Lesson-management` },
      { property: "og:description", content: `Terms for this subject.` },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  const { subjectId } = Route.useParams();
  const sid = Number(subjectId);
  const { isTeacher } = useAuth();
  const subjectQ = useQuery({ queryKey: ["subject", sid], queryFn: () => getSubject(sid) });
  const termsQ = useQuery({ queryKey: ["terms", sid], queryFn: () => getTermsBySubject(sid) });

  return (
    <AppShell variant="light">
      <div className="p-6 md:p-10">
        <Breadcrumbs items={[
          { label: "Subjects", to: "/subjects" },
          { label: subjectQ.data?.name ?? "…" },
        ]} />
        <PageHeader
          title={subjectQ.data?.name ?? "Loading…"}
          subtitle="Select a term to view chapters."
          right={isTeacher ? <AddTermButton subjectId={sid} /> : null}
        />

        {termsQ.isLoading && <GridSkeleton />}
        {termsQ.error && <ErrorBanner msg={(termsQ.error as Error).message} />}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {termsQ.data?.map((t) => (
            <Link
              key={t.id}
              to="/subjects/$subjectId/terms/$termId"
              params={{ subjectId, termId: String(t.id) }}
              className="card-elev p-5 transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-accent-foreground">
                  T{t.order}
                </span>
                <h3 className="text-base font-bold">{t.name}</h3>
              </div>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                Open term <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export function AddTermButton({ subjectId }: { subjectId: number }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [order, setOrder] = useState(1);
  
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: () => createTerm(subjectId, { name, order }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["terms", subjectId] });
      setOpen(false);
      setName("");
      setOrder(order + 1);
    }
  });

  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
        <Plus className="h-4 w-4" /> Add Term
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">Add Term</h2>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-muted"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-4 text-left">
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Name</span>
                <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-input bg-surface p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="e.g. Term 1" />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Order (Sequence)</span>
                <input type="number" value={order} onChange={(e) => setOrder(Number(e.target.value))} className="w-full rounded-xl border border-input bg-surface p-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" min={1} />
              </label>
              <button
                onClick={() => mut.mutate()}
                disabled={mut.isPending || !name}
                className="mt-6 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {mut.isPending ? "Adding..." : "Add Term"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
