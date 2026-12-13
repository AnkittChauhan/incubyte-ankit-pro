import { CalendarCheck2, Lock, Sparkles, Ticket } from "lucide-react";

export function AuthShowcase() {
  return (
    <div className="relative hidden overflow-hidden rounded-3xl bg-slate-950 p-8 text-white shadow-xl lg:flex lg:flex-col lg:justify-between">
      {/* Ambient backdrop glows */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />

      <div className="relative space-y-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-indigo-200 backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" />
          Live Event Box Office
        </span>

        <div className="space-y-2.5">
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Reserve seats in seconds, never miss a show.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Browse upcoming concerts, tech conferences, sports finals, and theatre nights with
            real-time availability and instant pass management.
          </p>
        </div>

        <ul className="space-y-3 pt-2 text-sm text-slate-300">
          <li className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
              <Lock className="h-4 w-4" />
            </span>
            Concurrency-safe seat reservation with instant confirmation
          </li>
          <li className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
              <CalendarCheck2 className="h-4 w-4" />
            </span>
            One-click cancellation before event start with automatic seat release
          </li>
        </ul>
      </div>

      {/* Floating preview ticket stub */}
      <div className="animate-float-slow relative mt-10 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-indigo-500/30 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-200">
            Concert Pass
          </span>
          <span className="font-mono text-xs text-slate-300">CON-2027</span>
        </div>
        <p className="mt-2.5 text-base font-semibold text-white">Symphony Under the Stars</p>
        <p className="text-xs text-slate-300">City Amphitheater · Mar 15, 7:30 PM</p>

        <div className="my-3 border-t border-dashed border-white/20" />

        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <Ticket className="h-3.5 w-3.5" />2 Seats Confirmed
          </span>
          <span className="font-mono font-semibold text-white">$150.00</span>
        </div>
      </div>
    </div>
  );
}
