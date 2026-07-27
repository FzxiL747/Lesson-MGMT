import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { AppShell, PageHeader } from "../components/AppShell";
import { getStudents } from "../services/students";
import { useAuth } from "../lib/auth-context";
import { ArrowUpDown } from "lucide-react";

export const Route = createFileRoute("/_app/students/")({
  head: () => ({
    meta: [
      { title: "Students — Lesson-management" },
      { name: "description", content: "Class roster with search and sorting." },
      { property: "og:title", content: "Students — Lesson-management" },
      { property: "og:description", content: "Class roster with search and sorting." },
    ],
  }),
  component: StudentsPage,
});

function StudentsPage() {
  const { isTeacher } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!isTeacher) navigate({ to: "/dashboard", replace: true });
  }, [isTeacher, navigate]);

  const { data, isLoading } = useQuery({ queryKey: ["students"], queryFn: getStudents });
  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState<"fullName" | "email" | "enrollmentDate">("fullName");
  const [asc, setAsc] = useState(true);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const filtered = useMemo(() => {
    const list = (data ?? []).filter((s) =>
      !q || s.fullName.toLowerCase().includes(q.toLowerCase()) || s.email.toLowerCase().includes(q.toLowerCase()),
    );
    return list.sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      return (av < bv ? -1 : av > bv ? 1 : 0) * (asc ? 1 : -1);
    });
  }, [data, q, sortKey, asc]);

  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);
  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));

  const toggle = (k: typeof sortKey) => sortKey === k ? setAsc((v) => !v) : (setSortKey(k), setAsc(true));

  return (
    <AppShell variant="light">
      <div className="p-6 md:p-10">
        <PageHeader
          title="Students"
          subtitle={`${filtered.length} students in this classroom`}
          right={
            <input
              value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder="Search students…"
              className="w-64 rounded-xl border border-input bg-surface px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
            />
          }
        />

        <div className="card-elev overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <ThSortable label="Name"       active={sortKey === "fullName"} asc={asc} onClick={() => toggle("fullName")} />
                <ThSortable label="Email"      active={sortKey === "email"}    asc={asc} onClick={() => toggle("email")} />
                <ThSortable label="Enrolled"   active={sortKey === "enrollmentDate"} asc={asc} onClick={() => toggle("enrollmentDate")} />
                <th className="px-4 py-3 font-semibold">Guardian</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={5} className="p-4 text-muted-foreground">Loading…</td></tr>}
              {!isLoading && pageItems.length === 0 && (
                <tr><td colSpan={5} className="p-4 text-muted-foreground">No students match.</td></tr>
              )}
              {pageItems.map((s) => (
                <tr key={s.id} className="border-t border-border hover:bg-muted/40">
                  <td className="px-4 py-2.5 font-medium">{s.fullName}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{s.email}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{s.enrollmentDate}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{s.guardianName} · {s.guardianContact}</td>
                  <td className="px-4 py-2.5 text-right">
                    <Link
                      to="/students/$studentId"
                      params={{ studentId: String(s.id) }}
                      className="text-primary hover:underline"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2 text-xs">
            <span className="text-muted-foreground">Page {page} of {pageCount}</span>
            <div className="flex gap-1">
              <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="rounded border border-border px-2 py-1 disabled:opacity-50">Prev</button>
              <button disabled={page === pageCount} onClick={() => setPage((p) => p + 1)} className="rounded border border-border px-2 py-1 disabled:opacity-50">Next</button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function ThSortable({ label, active, asc, onClick }: { label: string; active: boolean; asc: boolean; onClick: () => void }) {
  return (
    <th className="px-4 py-3 font-semibold">
      <button onClick={onClick} className={`inline-flex items-center gap-1 ${active ? "text-foreground" : ""}`}>
        {label} <ArrowUpDown className="h-3 w-3 opacity-60" />
        {active && <span className="text-[10px]">{asc ? "↑" : "↓"}</span>}
      </button>
    </th>
  );
}
