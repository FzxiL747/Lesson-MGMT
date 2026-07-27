import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell, PageHeader } from "../components/AppShell";
import { useAuth } from "../lib/auth-context";
import { useTheme } from "../lib/use-theme";
import { Sun, Moon } from "lucide-react";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Lesson-management" },
      { name: "description", content: "Profile and preferences." },
      { property: "og:title", content: "Settings — Lesson-management" },
      { property: "og:description", content: "Profile and preferences." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { updateProfile } = await import("../services/auth");
      await updateProfile({ fullName, phone });
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell variant="light">
      <div className="p-6 md:p-10">
        <PageHeader title="Settings" subtitle="Manage your profile and preferences." />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <form onSubmit={save} className="card-elev p-5">
            <h3 className="mb-3 text-sm font-semibold">Profile</h3>
            <div className="space-y-3">
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Full name</span>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border border-input bg-surface p-2 text-sm" />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Email</span>
                <input value={user?.email ?? ""} disabled className="w-full rounded-lg border border-input bg-muted p-2 text-sm text-muted-foreground" />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Phone</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-input bg-surface p-2 text-sm" />
              </label>
            </div>
            <button type="submit" disabled={busy} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-70">
              {busy ? "Saving..." : saved ? "Saved!" : "Save changes"}
            </button>
          </form>

          <div className="card-elev p-5">
            <h3 className="mb-3 text-sm font-semibold">Preferences</h3>
            <div className="flex items-center justify-between rounded-xl border border-border p-3">
              <div>
                <div className="text-sm font-medium">Theme</div>
                <div className="text-xs text-muted-foreground">Switch between light and dark</div>
              </div>
              <button onClick={toggle} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-accent">
                {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                {theme === "dark" ? "Light" : "Dark"}
              </button>
            </div>

            <div className="mt-3 rounded-xl border border-border p-3 text-sm text-muted-foreground">
              Notification preferences (email, push) — coming soon.
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
