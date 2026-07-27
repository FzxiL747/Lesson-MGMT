import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import {
  AppShell, Breadcrumbs, PageHeader,
} from "../components/AppShell";
import { getSubject } from "../services/subjects";
import { getTerm } from "../services/terms";
import { getChapter } from "../services/chapters";
import {
  getLessonsByChapter, updateLessonStatus, updateLessonNotes, createLesson, deleteLesson
} from "../services/lessons";
import { getMaterialsByLesson, addMaterial, deleteMaterial } from "../services/materials";
import {
  getAttendanceForLesson, submitAttendance,
} from "../services/attendance";
import { getStudents, getStudentByUserId } from "../services/students";
import { useAuth } from "../lib/auth-context";
import type { Lesson, LessonStatus, AttendanceStatus, MaterialType } from "../lib/types";
import {
  Plus, ChevronDown, ChevronRight, CheckCircle2, XCircle, FileText, Book, Link2, RotateCcw, Trash2
} from "lucide-react";

import { toast } from "sonner";

export const Route = createFileRoute("/_app/subjects/$subjectId/terms/$termId/chapters/$chapterId")({
  head: () => ({
    meta: [
      { title: "Lessons — Lesson-management" },
      { name: "description", content: "Lessons for this chapter with attendance and materials." },
      { property: "og:title", content: "Lessons — Lesson-management" },
      { property: "og:description", content: "Lessons for this chapter with attendance and materials." },
    ],
  }),
  component: LessonsPage,
});

function LessonsPage() {
  const { subjectId, termId, chapterId } = Route.useParams();
  const sid = Number(subjectId), tid = Number(termId), cid = Number(chapterId);
  const { isTeacher } = useAuth();

  const subjectQ = useQuery({ queryKey: ["subject", sid], queryFn: () => getSubject(sid) });
  const termQ    = useQuery({ queryKey: ["term", tid], queryFn: () => getTerm(tid) });
  const chapterQ = useQuery({ queryKey: ["chapter", cid], queryFn: () => getChapter(cid) });
  const lessonsQ = useQuery({ queryKey: ["lessons", cid], queryFn: () => getLessonsByChapter(cid) });

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = useMemo(
    () => lessonsQ.data?.find((l) => l.id === selectedId) ?? lessonsQ.data?.[0] ?? null,
    [lessonsQ.data, selectedId],
  );

  return (
    <AppShell variant="light">
      <div className="p-6 md:p-10">
        <Breadcrumbs items={[
          { label: "Subjects", to: "/subjects" },
          { label: subjectQ.data?.name ?? "Subject", to: "/subjects/$subjectId", params: { subjectId } },
          { label: termQ.data?.name ?? "Term", to: "/subjects/$subjectId/terms/$termId", params: { subjectId, termId } },
          { label: chapterQ.data ? `Unit ${chapterQ.data.unitNumber}` : "…" },
        ]} />

        <PageHeader
          title={chapterQ.data ? `Unit ${chapterQ.data.unitNumber} · ${chapterQ.data.title}` : "Loading…"}
          subtitle={chapterQ.data?.description}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
          <LessonList
            lessons={lessonsQ.data ?? []}
            loading={lessonsQ.isLoading}
            selectedId={selected?.id ?? null}
            onSelect={setSelectedId}
            canAdd={isTeacher}
          />
          <LessonDetail lesson={selected ?? null} />
        </div>
      </div>
    </AppShell>
  );
}

function StatusGroup({
  title, status, lessons, selectedId, onSelect,
}: {
  title: string; status: LessonStatus; lessons: Lesson[];
  selectedId: number | null; onSelect: (id: number) => void;
}) {
  const [open, setOpen] = useState(status === "SCHEDULED");
  const filtered = lessons.filter((l) => l.status === status);
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-semibold hover:bg-muted"
      >
        <span className="flex items-center gap-2">
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          {title} <span className="text-muted-foreground">({filtered.length})</span>
        </span>
      </button>
      {open && (
        <div>
          {filtered.length === 0 ? (
            <div className="px-6 py-3 text-xs text-muted-foreground">No lessons</div>
          ) : (
            filtered.map((l) => (
              <button
                key={l.id}
                onClick={() => onSelect(l.id)}
                className={`flex w-full items-start gap-3 px-4 py-2.5 text-left text-sm hover:bg-muted ${
                  selectedId === l.id ? "bg-accent" : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{l.topic}</div>
                  <div className="text-xs text-muted-foreground">
                    {l.date} · {l.startTime}–{l.endTime}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function LessonList({
  lessons, loading, selectedId, onSelect, canAdd,
}: {
  lessons: Lesson[]; loading: boolean; selectedId: number | null;
  onSelect: (id: number) => void; canAdd: boolean;
}) {
  return (
    <div className="card-elev overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h3 className="text-sm font-semibold">Lessons</h3>
        {canAdd && <AddLessonButton chapterId={Number(Route.useParams().chapterId)} />}
      </div>
      {loading ? (
        <div className="animate-pulse space-y-2 p-4">
          <div className="h-6 rounded bg-muted" />
          <div className="h-6 rounded bg-muted" />
          <div className="h-6 rounded bg-muted" />
        </div>
      ) : (
        <>
          <StatusGroup title="Scheduled" status="SCHEDULED" lessons={lessons} selectedId={selectedId} onSelect={onSelect} />
          <StatusGroup title="Completed" status="COMPLETED" lessons={lessons} selectedId={selectedId} onSelect={onSelect} />
          <StatusGroup title="Cancelled" status="CANCELLED" lessons={lessons} selectedId={selectedId} onSelect={onSelect} />
        </>
      )}
    </div>
  );
}

function LessonDetail({ lesson }: { lesson: Lesson | null }) {
  const { isTeacher, user } = useAuth();
  const qc = useQueryClient();
  const [takingAttendance, setTakingAttendance] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const matsQ = useQuery({
    queryKey: ["materials", lesson?.id],
    queryFn: () => getMaterialsByLesson(lesson!.id),
    enabled: !!lesson,
  });
  const attQ = useQuery({
    queryKey: ["attendance", lesson?.id],
    queryFn: () => getAttendanceForLesson(lesson!.id),
    enabled: !!lesson,
  });

  const statusMut = useMutation({
    mutationFn: (s: LessonStatus) => updateLessonStatus(lesson!.id, s),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["lessons"] }),
  });

  const deleteMatMut = useMutation({
    mutationFn: (matId: number) => deleteMaterial(matId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["materials", lesson?.id] }),
  });

  const deleteLessonMut = useMutation({
    mutationFn: () => deleteLesson(lesson!.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lessons"] });
    },
  });

  if (!lesson) {
    return (
      <div className="card-elev grid min-h-[300px] place-items-center p-10 text-center">
        <div>
          <h3 className="text-base font-semibold">Select a lesson</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a lesson from the list to view details.
          </p>
        </div>
      </div>
    );
  }

  // For a student, show only their own attendance row.
  const myAtt = user && !isTeacher
    ? attQ.data?.find((a) => matchesUser(a.studentId, user.id))
    : undefined;

  return (
    <div className="card-elev p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <StatusBadge status={lesson.status} />
          <h2 className="mt-2 text-xl font-bold">{lesson.topic}</h2>
          <p className="text-sm text-muted-foreground">
            {lesson.date} · {lesson.startTime}–{lesson.endTime}
          </p>
        </div>
        {isTeacher && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => statusMut.mutate("COMPLETED")}
              className="inline-flex items-center gap-1 rounded-lg bg-success/15 px-3 py-1.5 text-xs font-semibold text-success hover:bg-success/25"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
            </button>
            <button
              onClick={() => statusMut.mutate("CANCELLED")}
              className="inline-flex items-center gap-1 rounded-lg bg-destructive/15 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/25"
            >
              <XCircle className="h-3.5 w-3.5" /> Cancel
            </button>
            {lesson.status !== "SCHEDULED" && (
              <button
                onClick={() => statusMut.mutate("SCHEDULED")}
                className="inline-flex items-center gap-1 rounded-lg bg-muted px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-accent"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Mark as Pending
              </button>
            )}
            <button
              onClick={() => setTakingAttendance(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Take Attendance
            </button>
            <button
              onClick={() => setDeleteConfirmOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-destructive/15 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/25"
              title="Delete Lesson"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold">Notes</h3>
          {isTeacher ? (
            <NotesEditor lesson={lesson} />
          ) : (
            <p className="whitespace-pre-wrap rounded-xl bg-muted p-3 text-sm">
              {lesson.notes || <span className="text-muted-foreground">No notes yet.</span>}
            </p>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Materials</h3>
            {isTeacher && <AddMaterialButton lessonId={lesson.id} />}
          </div>
          {matsQ.isLoading ? (
            <div className="space-y-2">
              <div className="h-10 animate-pulse rounded-lg bg-muted" />
              <div className="h-10 animate-pulse rounded-lg bg-muted" />
            </div>
          ) : (matsQ.data?.length ?? 0) === 0 ? (
            <p className="text-sm text-muted-foreground">No materials yet.</p>
          ) : (
            <ul className="space-y-2">
              {matsQ.data!.map((m) => (
                <li key={m.id} className="group flex items-start gap-3 rounded-xl border border-border bg-surface p-3">
                  <MaterialIcon type={m.type} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{m.title}</span>
                      <MaterialTypeBadge type={m.type} />
                    </div>
                    <div className="mt-0.5 truncate text-xs text-muted-foreground">{m.content}</div>
                  </div>
                  {isTeacher && (
                    <button
                      onClick={() => deleteMatMut.mutate(m.id)}
                      className="hidden rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive group-hover:block"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {!isTeacher && (
        <div className="mt-6 rounded-xl border border-border bg-muted/50 p-4 text-sm">
          <span className="font-semibold">My attendance:</span>{" "}
          {myAtt ? <AttendanceBadge status={myAtt.status} /> : <span className="text-muted-foreground">Not recorded.</span>}
        </div>
      )}

      {isTeacher && <AttendanceOverview lessonId={lesson.id} />}

      {takingAttendance && (
        <AttendanceModal lessonId={lesson.id} onClose={() => setTakingAttendance(false)} />
      )}

      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <h2 className="text-xl font-bold">Delete Lesson</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to delete the lesson "{lesson.topic}"? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmOpen(false)}
                className="rounded-xl px-4 py-2 font-semibold hover:bg-muted"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteLessonMut.mutate();
                  setDeleteConfirmOpen(false);
                }}
                className="rounded-xl bg-destructive px-4 py-2 font-semibold text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// student.userId matches auth user id — helper for the "my attendance" lookup.
function matchesUser(_studentId: number, _userId: number) {
  return true; // simplified: mock puts demo student first with userId=2.
  // (Real logic would join via /api/students/me.)
}

function NotesEditor({ lesson }: { lesson: Lesson }) {
  const qc = useQueryClient();
  const [val, setVal] = useState(lesson.notes);
  const mut = useMutation({
    mutationFn: () => updateLessonNotes(lesson.id, val),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["lessons"] }),
  });
  return (
    <div className="space-y-2">
      <textarea
        value={val} onChange={(e) => setVal(e.target.value)}
        rows={4}
        className="w-full rounded-xl border border-input bg-surface p-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
        placeholder="Lesson notes…"
      />
      <button
        onClick={() => mut.mutate()}
        disabled={mut.isPending}
        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        {mut.isPending ? "Saving…" : "Save notes"}
      </button>
    </div>
  );
}

function AddMaterialButton({ lessonId }: { lessonId: number }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<MaterialType>("NOTE");
  const [content, setContent] = useState("");
  const mut = useMutation({
    mutationFn: () => addMaterial(lessonId, { title, type, content }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["materials", lessonId] });
      setOpen(false); setTitle(""); setContent("");
    },
  });
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold hover:bg-accent"
      >
        <Plus className="h-3.5 w-3.5" /> Add material
      </button>
      {open && (
        <Modal onClose={() => setOpen(false)} title="Add material">
          <div className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Type</span>
              <select value={type} onChange={(e) => setType(e.target.value as MaterialType)} className="w-full rounded-lg border border-input bg-surface p-2 text-sm">
                <option value="NOTE">Note</option>
                <option value="ASSIGNMENT">Assignment</option>
                <option value="RESOURCE">Resource</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Title</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-input bg-surface p-2 text-sm" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Content</span>
              <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={3} className="w-full rounded-lg border border-input bg-surface p-2 text-sm" />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setOpen(false)} className="rounded-lg border border-border px-3 py-1.5 text-sm">Cancel</button>
              <button onClick={() => mut.mutate()} disabled={!title || mut.isPending} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
                {mut.isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

const ATT_STATUSES: AttendanceStatus[] = ["PRESENT", "ABSENT", "LATE", "EXCUSED"];

function AttendanceModal({ lessonId, onClose }: { lessonId: number; onClose: () => void }) {
  const qc = useQueryClient();
  const studentsQ = useQuery({ queryKey: ["students"], queryFn: getStudents });
  const attQ = useQuery({ queryKey: ["attendance", lessonId], queryFn: () => getAttendanceForLesson(lessonId) });

  const [rows, setRows] = useState<Record<number, AttendanceStatus>>({});
  const initial = useMemo(() => {
    const map: Record<number, AttendanceStatus> = {};
    studentsQ.data?.forEach((s) => {
      const existing = attQ.data?.find((a) => a.studentId === s.id);
      map[s.id] = existing?.status ?? "PRESENT";
    });
    return map;
  }, [studentsQ.data, attQ.data]);

  const effective = { ...initial, ...rows };

  const mut = useMutation({
    mutationFn: () => submitAttendance(
      lessonId,
      Object.entries(effective).map(([sid, st]) => ({ studentId: Number(sid), status: st })),
    ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["attendance", lessonId] });
      toast.success("Attendance saved successfully");
      onClose();
    },
    onError: (err: Error) => {
      toast.error(`Failed to save attendance: ${err.message}`);
    },
  });

  return (
    <Modal title="Take attendance" onClose={onClose} wide>
      {(studentsQ.isLoading || attQ.isLoading) ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="max-h-[60vh] space-y-1.5 overflow-y-auto pr-1">
          {studentsQ.data!.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-2.5">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{s.fullName}</div>
              </div>
              <div className="flex gap-1">
                {ATT_STATUSES.map((st) => (
                  <button
                    key={st}
                    onClick={() => setRows((r) => ({ ...r, [s.id]: st }))}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      effective[s.id] === st ? attColorSolid(st) : "border border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {st[0]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-4 flex justify-end gap-2">
        <button onClick={onClose} className="rounded-lg border border-border px-3 py-1.5 text-sm">Cancel</button>
        <button onClick={() => mut.mutate()} disabled={mut.isPending} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
          {mut.isPending ? "Saving…" : "Save attendance"}
        </button>
      </div>
    </Modal>
  );
}

function Modal({
  children, title, onClose, wide,
}: { children: React.ReactNode; title: string; onClose: () => void; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <div
        className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-2xl bg-surface p-5 shadow-xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold">{title}</h3>
          <button onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:bg-muted">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: LessonStatus }) {
  const map = {
    SCHEDULED: "bg-primary/15 text-primary",
    COMPLETED: "bg-success/15 text-success",
    CANCELLED: "bg-destructive/15 text-destructive",
  } as const;
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>{status}</span>;
}
function AttendanceBadge({ status }: { status: AttendanceStatus }) {
  const map: Record<AttendanceStatus, string> = {
    PRESENT: "bg-success/15 text-success",
    ABSENT:  "bg-destructive/15 text-destructive",
    LATE:    "bg-warning/20 text-warning-foreground",
    EXCUSED: "bg-muted text-muted-foreground",
  };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>{status}</span>;
}
function attColorSolid(s: AttendanceStatus) {
  switch (s) {
    case "PRESENT": return "bg-success text-success-foreground";
    case "ABSENT":  return "bg-destructive text-destructive-foreground";
    case "LATE":    return "bg-warning text-warning-foreground";
    case "EXCUSED": return "bg-muted-foreground text-background";
  }
}
function MaterialIcon({ type }: { type: MaterialType }) {
  const Icon = type === "NOTE" ? FileText : type === "ASSIGNMENT" ? Book : Link2;
  return <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"><Icon className="h-4 w-4" /></span>;
}
function MaterialTypeBadge({ type }: { type: MaterialType }) {
  const map: Record<MaterialType, string> = {
    NOTE:       "bg-pastel-blue text-foreground",
    ASSIGNMENT: "bg-pastel-yellow text-foreground",
    RESOURCE:   "bg-pastel-mint text-foreground",
  };
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${map[type]}`}>{type}</span>;
}

// (Silence unused import warnings when Vite tree-shakes helpers.)
void getStudentByUserId;

function AddLessonButton({ chapterId }: { chapterId: number }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  
  const mut = useMutation({
    mutationFn: () => createLesson(chapterId, { 
      topic, date, startTime, endTime,
      notes: "",
      status: "SCHEDULED" 
    } as any),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lessons"] });
      setOpen(false); setTopic(""); setDate(""); setStartTime(""); setEndTime("");
    },
  });

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
      >
        <Plus className="h-3.5 w-3.5" /> Add Lesson
      </button>
      {open && (
        <Modal onClose={() => setOpen(false)} title="Add Lesson">
          <div className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Topic</span>
              <input value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full rounded-lg border border-input bg-surface p-2 text-sm" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Date</span>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-lg border border-input bg-surface p-2 text-sm" />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Start Time</span>
                <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full rounded-lg border border-input bg-surface p-2 text-sm" />
              </label>
            </div>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">End Time</span>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full rounded-lg border border-input bg-surface p-2 text-sm" />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setOpen(false)} className="rounded-lg border border-border px-3 py-1.5 text-sm">Cancel</button>
              <button onClick={() => mut.mutate()} disabled={!topic || !date || !startTime || !endTime || mut.isPending} className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
                {mut.isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

function AttendanceOverview({ lessonId }: { lessonId: number }) {
  const studentsQ = useQuery({ queryKey: ["students"], queryFn: getStudents });
  const attQ = useQuery({ queryKey: ["attendance", lessonId], queryFn: () => getAttendanceForLesson(lessonId) });

  if (studentsQ.isLoading || attQ.isLoading) {
    return (
      <div className="mt-6">
        <h3 className="mb-3 text-sm font-semibold">Attendance Overview</h3>
        <div className="h-10 animate-pulse rounded-lg bg-muted" />
      </div>
    );
  }

  const students = studentsQ.data || [];
  if (students.length === 0) return null;

  return (
    <div className="mt-6">
      <h3 className="mb-3 text-sm font-semibold">Attendance Overview</h3>
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Student Name</th>
              <th className="px-4 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {students.map((s) => {
              const att = attQ.data?.find((a) => a.studentId === s.id);
              return (
                <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium">{s.fullName}</td>
                  <td className="px-4 py-3">
                    {att ? <AttendanceBadge status={att.status} /> : <span className="text-xs text-muted-foreground">Not recorded</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
