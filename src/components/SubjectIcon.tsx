import { Calculator, Atom, Brain, Globe, Server, BarChart3, Zap, Book } from "lucide-react";

export function SubjectIcon({ icon, className = "h-5 w-5" }: { icon?: string; className?: string }) {
  if (!icon) return <Book className={className} />;

  // If it's an emoji or very short string (<= 2 characters)
  if (Array.from(icon).length <= 2) {
    return <span className="text-xl">{icon}</span>;
  }

  const name = icon.toLowerCase();
  if (name.includes("calculator") || name.includes("math")) return <Calculator className={className} />;
  if (name.includes("atom") || name.includes("physics")) return <Atom className={className} />;
  if (name.includes("brain") || name.includes("ai")) return <Brain className={className} />;
  if (name.includes("globe") || name.includes("network")) return <Globe className={className} />;
  if (name.includes("server") || name.includes("os") || name.includes("system")) return <Server className={className} />;
  if (name.includes("chart") || name.includes("data")) return <BarChart3 className={className} />;
  if (name.includes("zap") || name.includes("algo") || name.includes("code") || name.includes("comp")) return <Zap className={className} />;

  return <Book className={className} />;
}
