// In-memory mock seed. Structured so the shape matches Spring Boot JSON.
// Includes deliberate duplicate `unitNumber` across two terms of the same
// subject to enforce the (termId, unitNumber) scoping rule in the UI.

import type {
  Subject, Term, Chapter, Lesson, LessonMaterial,
  Student, Attendance, User,
} from "./types";

let nextId = 1000;
const id = () => ++nextId;

export const users: User[] = [
  { id: 1, fullName: "Ada Sharma", email: "teacher@demo.io", role: "TEACHER", password: "teachpass@123", phone: "+91 98765 43210", createdAt: "2024-01-15T08:00:00Z" },
  { id: 2, fullName: "Ravi Menon",  email: "student@demo.io", role: "STUDENT", password: "studpass@123", phone: "+91 91234 56789", createdAt: "2024-06-01T09:30:00Z" },
];

export const subjects: Subject[] = [
  { id: 11, name: "Artificial Intelligence", icon: "🧠", accentColor: "lavender", description: "Foundations of AI, search, and learning." },
  { id: 12, name: "Computer Networks",       icon: "🌐", accentColor: "blue",     description: "OSI/TCP-IP, routing, and modern protocols." },
  { id: 13, name: "Operating Systems",       icon: "🖥️", accentColor: "mint",     description: "Processes, memory, filesystems, concurrency." },
  { id: 14, name: "Basics of Data Science",  icon: "📊", accentColor: "yellow",   description: "Stats, exploration, and intro modelling." },
  { id: 15, name: "Competitive Programming", icon: "⚡", accentColor: "pink",     description: "Algorithms, DS, and problem-solving." },
];

// 3 terms per subject
export const terms: Term[] = subjects.flatMap((s, i) => [
  { id: 100 + i * 10 + 1, subjectId: s.id, name: "Term 1",          order: 1 },
  { id: 100 + i * 10 + 2, subjectId: s.id, name: "Term 2",          order: 2 },
  { id: 100 + i * 10 + 3, subjectId: s.id, name: "Final Revision",  order: 3 },
]);

// 5 chapters per term. IMPORTANT: unitNumber duplicates across terms of the
// same subject are intentional (e.g. Unit 3 exists in every term).
const CHAPTER_TITLES: Record<number, string[][]> = {
  11: [
    ["Intro to AI",       "Uninformed Search",   "Informed Search",       "Adversarial Search",  "Constraint Satisfaction"],
    ["Knowledge Repr.",   "Logic & Inference",   "Probabilistic Reason.", "Bayesian Networks",   "Decision Theory"],
    ["ML Foundations",    "Neural Networks",     "Reinforcement Learn.",  "Ethics of AI",        "Case Studies"],
  ],
  12: [
    ["Networking Basics", "Physical Layer",      "Data Link Layer",       "Network Layer",       "Transport Layer"],
    ["Application Layer", "HTTP & Web",          "DNS Internals",         "Network Security",    "Wireless Networks"],
    ["Advanced Routing",  "SDN Basics",          "QoS & Traffic Mgmt",    "Cloud Networking",    "Case Studies"],
  ],
  13: [
    ["OS Overview",       "Processes",           "Threads & Concurrency", "CPU Scheduling",      "Synchronization"],
    ["Memory Management", "Virtual Memory",      "File Systems",          "I/O Systems",         "Storage"],
    ["Distributed OS",    "Security",            "Virtualization",        "Containers",          "Case Studies"],
  ],
  14: [
    ["What is DS?",       "Data Types",          "Exploratory Analysis",  "Visualization",       "Descriptive Stats"],
    ["Probability",       "Inferential Stats",   "Regression",            "Classification",      "Clustering"],
    ["Feature Engineer.", "Model Evaluation",    "Pipelines",             "Ethics & Bias",       "Capstone Review"],
  ],
  15: [
    ["Complexity Basics", "Arrays & Strings",    "Sorting",               "Searching",           "Hashing"],
    ["Recursion",         "Dynamic Prog.",       "Greedy",                "Graphs",              "Trees"],
    ["Segment Trees",     "Number Theory",       "Game Theory",           "Advanced DP",         "Contest Practice"],
  ],
};

export const chapters: Chapter[] = terms.flatMap((t) => {
  const titles = CHAPTER_TITLES[t.subjectId][t.order - 1];
  return titles.map((title, idx) => ({
    id: id(),
    termId: t.id,
    unitNumber: idx + 1, // duplicates across terms — intentional
    title,
    description: `${title} — introduction, worked examples, and practice.`,
  }));
});

// Lessons: for each chapter, generate 3 lessons — one completed (past), one
// scheduled (future), and one cancelled — to exercise all statuses.
function iso(d: Date) { return d.toISOString().slice(0, 10); }
const today = new Date();
const day = (offset: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + offset);
  return iso(d);
};

export const lessons: Lesson[] = chapters.flatMap((c, idx) => {
  const base = idx * 3;
  return [
    { id: id(), chapterId: c.id, date: day(-(base % 45) - 3), startTime: "09:00", endTime: "10:00",
      topic: `${c.title} — overview`, notes: "Covered introduction and key definitions.", status: "COMPLETED" },
    { id: id(), chapterId: c.id, date: day((idx % 20) + 1), startTime: "11:00", endTime: "12:00",
      topic: `${c.title} — deep dive`, notes: "", status: "SCHEDULED" },
    { id: id(), chapterId: c.id, date: day((idx % 30) + 5), startTime: "14:00", endTime: "15:00",
      topic: `${c.title} — problem session`, notes: "Postponed due to schedule change.", status: idx % 5 === 0 ? "CANCELLED" : "SCHEDULED" },
  ];
});

export const materials: LessonMaterial[] = lessons
  .filter((_, i) => i % 2 === 0)
  .flatMap((l) => [
    { id: id(), lessonId: l.id, type: "NOTE",       title: "Lecture notes",   content: "Key points and diagrams for the session." },
    { id: id(), lessonId: l.id, type: "ASSIGNMENT", title: "Practice set",    content: "Solve problems 1–8; due before next class." },
    { id: id(), lessonId: l.id, type: "RESOURCE",   title: "Reference link",  content: "https://example.com/reading" },
  ]);

const FIRST = ["Ravi","Aarav","Isha","Neha","Kabir","Anaya","Rohan","Meera","Devansh","Priya","Arjun","Sara","Vikram","Diya","Aditya","Zara","Nikhil","Tara","Rehan","Kavya"];
const LAST  = ["Menon","Kapoor","Patel","Rao","Iyer","Shah","Reddy","Khan","Verma","Sharma","Bose","Malhotra","Nair","Singh","Chatterjee","Gupta","Joshi","Das","Bhat","Pillai"];

export const students: Student[] = Array.from({ length: 20 }, (_, i) => {
  const fullName = `${FIRST[i]} ${LAST[i]}`;
  return {
    id: 500 + i,
    userId: i === 0 ? 2 : 900 + i, // student #0 corresponds to demo student user
    fullName,
    email: `${FIRST[i].toLowerCase()}.${LAST[i].toLowerCase()}@class.demo`,
    guardianName: `${LAST[i]} Guardian`,
    guardianContact: `+91-98${(1000 + i).toString().padStart(4, "0")}`,
    dateOfBirth: `200${5 + (i % 4)}-0${1 + (i % 9)}-1${i % 9}`,
    enrollmentDate: "2025-04-01",
  };
});

// Attendance: for every COMPLETED lesson, generate an attendance row per
// student with a semi-random status skewed towards PRESENT.
const STATUSES = ["PRESENT","PRESENT","PRESENT","PRESENT","LATE","ABSENT","EXCUSED"] as const;
export const attendance: Attendance[] = lessons
  .filter((l) => l.status === "COMPLETED")
  .flatMap((l) =>
    students.map((s, i) => ({
      id: id(),
      lessonId: l.id,
      studentId: s.id,
      status: STATUSES[(l.id + s.id + i) % STATUSES.length],
      remarks: "",
    })),
  );

// Helper snapshots reused by services.
export const store = { users, subjects, terms, chapters, lessons, materials, students, attendance };
