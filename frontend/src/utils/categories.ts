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
  badge: string;
  iconCircle: string;
  accentText: string;
  Icon: LucideIcon;
}

const THEMES: Record<string, CategoryTheme> = {
  concert: {
    label: "Concert",
    badge: "bg-orange-50 text-orange-700 ring-1 ring-orange-200/80",
    iconCircle: "bg-orange-100 text-orange-600",
    accentText: "text-orange-600",
    Icon: Music,
  },
  conference: {
    label: "Conference",
    badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-200/90",
    iconCircle: "bg-orange-100 text-orange-600",
    accentText: "text-orange-600",
    Icon: Mic2,
  },
  sports: {
    label: "Sports",
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
    iconCircle: "bg-orange-100 text-orange-600",
    accentText: "text-orange-600",
    Icon: Trophy,
  },
  theatre: {
    label: "Theatre",
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80",
    iconCircle: "bg-orange-100 text-orange-600",
    accentText: "text-orange-600",
    Icon: Clapperboard,
  },
  workshop: {
    label: "Workshop",
    badge: "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80",
    iconCircle: "bg-orange-100 text-orange-600",
    accentText: "text-orange-600",
    Icon: Wrench,
  },
};

const DEFAULT_THEME: CategoryTheme = {
  label: "Event",
  badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-200/80",
  iconCircle: "bg-orange-100 text-orange-600",
  accentText: "text-orange-600",
  Icon: Sparkles,
};

export function getCategoryTheme(category: string): CategoryTheme {
  const key = category.trim().toLowerCase();
  return THEMES[key] ?? { ...DEFAULT_THEME, label: category || "Event" };
}
