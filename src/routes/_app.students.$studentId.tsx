import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { AppShell, Breadcrumbs, PageHeader } from "../components/AppShell";
import { getStudent, getStudentAttendance } from "../services/students";
import { useAuth } from "../lib/auth-context";

export const Route = createFileRoute("/_app/students/$studentId")({
  head: () => ({
    meta: [
      { title: "Student profile — Lesson-management" },
      { name: "description", content: "Student profile with attendance history." },
      { property: "og:title", content: "Student profile — Lesson-management" },
      { property: "og:description", content: "Student profile with attendance history." },
    ],
  }),
  component: StudentDetailPage,
});

function StudentDetailPage() {
  const { studentId } = Route.useParams();
  const id = Number(studentId);
  const { isTeacher } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { if (!isTeacher) navigate({ to: "/dashboard", replace: true }); }, [isTeacher, navigate]);

  const sQ = useQuery({ queryKey: ["student", id], queryFn: () => getStudent(id) });
  const aQ = useQuery({ queryKey: ["student-att", id], queryFn: () => getStudentAttendance(id) });

  const present = aQ.data?.filter((a) => a.status === "PRESENT" || a.status === "LATE").length ?? 0;
  const total = aQ.data?.length ?? 0;
  const pct = total ? Math.round((present / total) * 100) : 0;

  return (
    <AppShell variant="light">
      <div className="p-6 md:p-10">
        <Breadcrumbs items={[
          { label: "Students", to: "/students" },
          { label: sQ.data?.fullName ?? "…" },
        ]} />
        <PageHeader
          title={sQ.data?.fullName ?? "Loading…"}
          subtitle={sQ.data?.email}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="card-elev p-5">
            <div className="text-xs font-medium text-muted-foreground">Overall attendance</div>
            <div className="mt-1 text-3xl font-bold">{pct}%</div>
            <div className="mt-1 text-xs text-muted-foreground">{present}/{total} classes</div>
          </div>
          <div className="card-elev p-5 md:col-span-2">
            <h3 className="mb-2 text-sm font-semibold">Details</h3>
            {sQ.data && (
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-muted-foreground">Date of Birth</dt><dd>{sQ.data.dateOfBirth}</dd></div>
                <div><dt className="text-muted-foreground">Enrolled</dt><dd>{sQ.data.enrollmentDate}</dd></div>
                <div><dt className="text-muted-foreground">Guardian</dt><dd>{sQ.data.guardianName}</dd></div>
                <div><dt className="text-muted-foreground">Contact</dt><dd>{sQ.data.guardianContact}</dd></div>
              </dl>
            )}
          </div>
        </div>

        <h3 className="mt-8 mb-3 text-sm font-semibold">Attendance history</h3>
        <div className="card-elev overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Lesson</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {aQ.isLoading && <tr><td colSpan={2} className="p-4 text-muted-foreground">Loading…</td></tr>}
              {aQ.data?.slice(0, 40).map((a) => (
                <tr key={a.id} className="border-t border-border">
                  <td className="px-4 py-2 text-muted-foreground">
                    <div className="font-medium text-foreground">{a.lessonTopic || `Lesson #${a.lessonId}`}</div>
                    <div className="text-xs">{a.lessonDate}</div>
                  </td>
                  <td className="px-4 py-2">
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
              {(aQ.data?.length ?? 0) === 0 && !aQ.isLoading && (
                <tr><td colSpan={2} className="p-4 text-muted-foreground">No attendance records yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
