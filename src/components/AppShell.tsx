import { Link, useMatchRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  LayoutDashboard, BookOpen, Calendar, Users, Settings,
  Sun, Moon, LogOut, GraduationCap,
} from "lucide-react";
import { useAuth } from "../lib/auth-context";
import { useTheme } from "../lib/use-theme";

type Variant = "dark" | "light";

interface SidebarItem {
  to: string;
  label: string;
  icon: ReactNode;
}

function NavItem({ item, active }: { item: SidebarItem; active: boolean }) {
  return (
    <Link
      to={item.to}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
        active
          ? "bg-sidebar-active text-sidebar-active-foreground shadow"
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
      }`}
    >
      <span className="grid h-5 w-5 place-items-center">{item.icon}</span>
      <span>{item.label}</span>
    </Link>
  );
}

/**
 * AppShell renders the dark navy sidebar and a rounded, floating content
 * panel to its right. Pass variant="light" for drill-down pages that need the
 * off-white lavender surface; variant="dark" for the admin-style dashboards.
 */
export function AppShell({
  children,
  variant = "light",
}: {
  children: ReactNode;
  variant?: Variant;
}) {
  const { user, isTeacher, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const matchRoute = useMatchRoute();

  const items: SidebarItem[] = [
    { to: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { to: "/subjects",  label: "Subjects",  icon: <BookOpen className="h-4 w-4" /> },
    { to: "/schedule",  label: "Schedule",  icon: <Calendar className="h-4 w-4" /> },
    ...(isTeacher ? [{ to: "/students", label: "Students", icon: <Users className="h-4 w-4" /> }] : []),
    { to: "/settings",  label: "Settings",  icon: <Settings className="h-4 w-4" /> },
  ];

  const panelBg =
    variant === "dark"
      ? "bg-surface text-surface-foreground"
      : "bg-background text-foreground";

  return (
    <div className="min-h-screen bg-sidebar p-3 md:p-4">
      <div className="flex min-h-[calc(100vh-1.5rem)] gap-3 md:gap-4">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
          <div className="flex items-center gap-2 px-3 py-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-sidebar-active text-sidebar-active-foreground">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">Lesson·Mgmt</div>
              <div className="text-xs text-sidebar-muted">Classroom OS</div>
            </div>
          </div>

          <div className="mx-2 my-3 rounded-2xl bg-sidebar-accent p-3">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-sidebar-active text-sidebar-active-foreground font-semibold">
                {user?.fullName?.[0] ?? "U"}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{user?.fullName}</div>
                <div className="truncate text-xs text-sidebar-muted">
                  {user?.role === "TEACHER" ? "Teacher" : "Student"}
                </div>
              </div>
            </div>
          </div>

          <nav className="flex flex-1 flex-col gap-1 px-2">
            {items.map((it) => {
              const active = !!matchRoute({ to: it.to, fuzzy: it.to !== "/dashboard" });
              return <NavItem key={it.to} item={it} active={active} />;
            })}
          </nav>

          <div className="mt-2 flex items-center justify-between gap-2 px-3 py-3">
            <button
              onClick={toggle}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-sidebar-foreground/80 hover:bg-sidebar-accent"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {theme === "dark" ? "Light" : "Dark"}
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-sidebar-foreground/80 hover:bg-sidebar-accent"
            >
              <LogOut className="h-3.5 w-3.5" /> Log out
            </button>
          </div>
        </aside>

        {/* Content panel */}
        <main
          className={`flex-1 overflow-hidden rounded-3xl ${panelBg} shadow-2xl ring-1 ring-black/5`}
        >
          <div className="h-full max-h-[calc(100vh-2rem)] overflow-y-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

// Small helpers used across pages
export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string; params?: any }> }) {
  return (
    <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-sm">
      {items.map((it, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-muted-foreground">›</span>}
            {isLast || !it.to ? (
              <span className="font-medium text-foreground">{it.label}</span>
            ) : (
              <Link to={it.to} params={it.params} className="text-primary hover:underline">
                {it.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function PageHeader({
  title, subtitle, right,
}: { title: ReactNode; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

export const pastelClass: Record<string, string> = {
  blue:     "bg-pastel-blue",
  yellow:   "bg-pastel-yellow",
  pink:     "bg-pastel-pink",
  mint:     "bg-pastel-mint",
  lavender: "bg-pastel-lavender",
};
