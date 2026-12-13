import {
  Clapperboard,
  Mic2,
  Music,
  Sparkles,
  Trophy,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export interface CategoryTheme {
  label: string;
  accentBar: string;
  dot: string;
  badge: string;
  Icon: LucideIcon;
}

const THEMES: Record<string, CategoryTheme> = {
  concert: {
    label: "Concert",
    accentBar: "bg-indigo-600",
    dot: "bg-indigo-500",
    badge: "bg-indigo-50/80 text-indigo-700 ring-1 ring-indigo-200/60",
    Icon: Music,
  },
  conference: {
    label: "Conference",
    accentBar: "bg-sky-600",
    dot: "bg-sky-500",
    badge: "bg-sky-50/80 text-sky-700 ring-1 ring-sky-200/60",
    Icon: Mic2,
  },
  sports: {
    label: "Sports",
    accentBar: "bg-emerald-600",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50/80 text-emerald-700 ring-1 ring-emerald-200/60",
    Icon: Trophy,
  },
  theatre: {
    label: "Theatre",
    accentBar: "bg-rose-600",
    dot: "bg-rose-500",
    badge: "bg-rose-50/80 text-rose-700 ring-1 ring-rose-200/60",
    Icon: Clapperboard,
  },
  workshop: {
    label: "Workshop",
    accentBar: "bg-amber-600",
    dot: "bg-amber-500",
    badge: "bg-amber-50/80 text-amber-800 ring-1 ring-amber-200/70",
    Icon: Wrench,
  },
};

const DEFAULT_THEME: CategoryTheme = {
  label: "Event",
  accentBar: "bg-slate-700",
  dot: "bg-slate-500",
  badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-200/80",
  Icon: Sparkles,
};

export function getCategoryTheme(category: string): CategoryTheme {
  const key = category.trim().toLowerCase();
  return THEMES[key] ?? { ...DEFAULT_THEME, label: category || "Event" };
}
