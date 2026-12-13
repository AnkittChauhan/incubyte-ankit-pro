import { ArrowUpRight, Calendar, Flame, MapPin, Users } from "lucide-react";
import type { EventItem } from "../types";
import { getCategoryTheme } from "../utils/categories";
import { formatEventDate, formatPrice, hasEventStarted } from "../utils/format";

interface EventCardProps {
  event: EventItem;
  index?: number;
  onBook: (event: EventItem) => void;
}

export function EventCard({ event, index = 0, onBook }: EventCardProps) {
  const soldOut = event.seats_available <= 0;
  const started = hasEventStarted(event.event_datetime);
  const disabled = soldOut || started;
  const sellingFast = !disabled && event.seats_available <= 15;

  const theme = getCategoryTheme(event.category);
  const CategoryIcon = theme.Icon;

  let buttonLabel = "Book";
  if (started) buttonLabel = "Started";
  else if (soldOut) buttonLabel = "Sold Out";

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
      className="animate-fade-up group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg"
    >
      {/* Category gradient strip */}
      <div className={`relative bg-gradient-to-r ${theme.gradient} px-5 py-3.5 text-white`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${theme.iconBg}`}>
              <CategoryIcon className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-white/95">
              {theme.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {sellingFast && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-950">
                <Flame className="h-3 w-3" />
                Selling fast
              </span>
            )}
            <span className="rounded-md bg-black/20 px-2 py-0.5 font-mono text-[11px] font-medium text-white/95 backdrop-blur-xs">
              {event.event_code}
            </span>
          </div>
        </div>
      </div>

      {/* Event body */}
      <div className="flex-1 p-5 pb-4">
        <h2 className="text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-indigo-700">
          {event.name}
        </h2>

        <dl className="mt-3.5 space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <dd className="truncate">{event.venue}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <dd>{formatEventDate(event.event_datetime)}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
            <dd>
              {soldOut ? (
                <span className="font-semibold text-rose-600">0 seats left</span>
              ) : (
                <span className="font-medium text-slate-700">
                  {event.seats_available} seats available
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      {/* Ticket perforation divider */}
      <div className="relative flex items-center px-5">
        <span className="-ml-8 h-5 w-5 rounded-full border border-slate-200/80 bg-slate-50" />
        <div className="w-full border-t border-dashed border-slate-200" />
        <span className="-mr-8 h-5 w-5 rounded-full border border-slate-200/80 bg-slate-50" />
      </div>

      {/* Price & action footer */}
      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Ticket price
          </p>
          <p className="font-mono text-lg font-bold text-slate-900">
            {formatPrice(event.ticket_price)}
          </p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:brightness-110 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-500 disabled:shadow-none"
        >
          {buttonLabel}
          {!disabled && <ArrowUpRight className="h-4 w-4" />}
        </button>
      </div>
    </article>
  );
}
