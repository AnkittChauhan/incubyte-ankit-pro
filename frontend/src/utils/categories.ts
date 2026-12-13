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
  gradient: string;
  badge: string;
  iconBg: string;
  Icon: LucideIcon;
}

const THEMES: Record<string, CategoryTheme> = {
  concert: {
    label: "Concert",
    gradient: "from-indigo-600 via-violet-600 to-fuchsia-600",
    badge: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70",
    iconBg: "bg-white/20 text-white",
    Icon: Music,
  },
  conference: {
    label: "Conference",
    gradient: "from-sky-600 via-blue-600 to-indigo-700",
    badge: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/70",
    iconBg: "bg-white/20 text-white",
    Icon: Mic2,
  },
  sports: {
    label: "Sports",
    gradient: "from-emerald-600 via-teal-600 to-cyan-600",
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70",
    iconBg: "bg-white/20 text-white",
    Icon: Trophy,
  },
  theatre: {
    label: "Theatre",
    gradient: "from-rose-600 via-pink-600 to-amber-500",
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70",
    iconBg: "bg-white/20 text-white",
    Icon: Clapperboard,
  },
  workshop: {
    label: "Workshop",
    gradient: "from-amber-500 via-orange-500 to-rose-500",
    badge: "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80",
    iconBg: "bg-white/20 text-white",
    Icon: Wrench,
  },
};

const DEFAULT_THEME: CategoryTheme = {
  label: "Event",
  gradient: "from-slate-700 via-slate-800 to-slate-900",
  badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
  iconBg: "bg-white/20 text-white",
  Icon: Sparkles,
};

export function getCategoryTheme(category: string): CategoryTheme {
  const key = category.trim().toLowerCase();
  return THEMES[key] ?? { ...DEFAULT_THEME, label: category || "Event" };
}
