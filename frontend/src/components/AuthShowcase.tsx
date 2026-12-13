import { CalendarCheck2, Lock, Ticket } from "lucide-react";
import { PixelCard } from "./PixelCard";
import { RotatingWord } from "./RotatingWord";

export function AuthShowcase() {
  return (
    <PixelCard className="hidden border-2 border-black/80 p-8 lg:flex lg:flex-col lg:justify-between">
      <div className="flex h-full flex-col justify-between">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="wordmark-gradient text-3xl font-extrabold tracking-tight">
              TicketDesk
            </span>
            <RotatingWord words={["-Box Office", "-Live Seats", "-Ticket Pass"]} />
          </div>

          <div className="space-y-2.5">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Reserve seats in seconds, never miss a show.
            </h2>
            <p className="text-sm leading-relaxed text-white/70">
              Browse upcoming concerts, conferences, sports finals, and theatre nights with instant
              booking passes.
            </p>
          </div>

          <ul className="space-y-3 pt-1 text-sm text-white/80">
            <li className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500/20 text-orange-400">
                <Lock className="h-4 w-4" />
              </span>
              Concurrency-safe seat reservation with instant confirmation
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500/20 text-orange-400">
                <CalendarCheck2 className="h-4 w-4" />
              </span>
              Cancel upcoming bookings anytime before event start
            </li>
          </ul>
        </div>

        {/* Dashed high-contrast preview stub */}
        <div className="mt-10 rounded-xl border-2 border-dashed border-white/30 bg-white/5 p-4">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-orange-500 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
              Concert Pass
            </span>
            <span className="font-mono text-xs text-white/70">CON-2027</span>
          </div>
          <p className="mt-2.5 text-base font-bold text-white">Symphony Under the Stars</p>
          <p className="text-xs text-white/65">City Amphitheater · Mar 15, 7:30 PM</p>

          <div className="my-3 border-t-2 border-dashed border-white/20" />

          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-orange-300">
              <Ticket className="h-3.5 w-3.5" />2 Seats Confirmed
            </span>
            <span className="font-mono font-bold text-white">$150.00</span>
          </div>
        </div>
      </div>
    </PixelCard>
  );
}
