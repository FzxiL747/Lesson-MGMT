// Theme toggle helper (light/dark). Persists to localStorage.
import { useEffect, useState } from "react";

const KEY = "lm.theme";
type Theme = "light" | "dark";

function apply(t: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", t === "dark");
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => {
    const stored = (typeof window !== "undefined" && window.localStorage.getItem(KEY)) as Theme | null;
    const initial = stored ?? "light";
    setTheme(initial);
    apply(initial);
  }, []);
  const toggle = () => {
    setTheme((prev) => {
      const next: Theme = prev === "light" ? "dark" : "light";
      window.localStorage.setItem(KEY, next);
      apply(next);
      return next;
    });
  };
  return { theme, toggle };
}
