import { ArrowUpRight, Calendar, MapPin, Users } from "lucide-react";
import type { EventItem } from "../types";
import { getCategoryTheme } from "../utils/categories";
import { formatEventDate, formatPrice, hasEventStarted } from "../utils/format";

interface EventCardProps {
  event: EventItem;
  index?: number;
  onBook: (event: EventItem) => void;
}

function getDateBadgeParts(isoString: string): { month: string; day: string } | null {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return null;
  return {
    month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(d).toUpperCase(),
    day: String(d.getDate()),
  };
}

export function EventCard({ event, index = 0, onBook }: EventCardProps) {
  const soldOut = event.seats_available <= 0;
  const started = hasEventStarted(event.event_datetime);
  const disabled = soldOut || started;
  const sellingFast = !disabled && event.seats_available <= 15;

  const theme = getCategoryTheme(event.category);
  const CategoryIcon = theme.Icon;
  const dateParts = getDateBadgeParts(event.event_datetime);

  let buttonLabel = "Book";
  if (started) buttonLabel = "Started";
  else if (soldOut) buttonLabel = "Sold Out";

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
      className="animate-fade-up group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-md"
    >
      {/* Subtle 3px architectural accent bar */}
      <div className={`h-1 w-full ${theme.accentBar}`} />

      {/* Event body */}
      <div className="flex-1 p-5 pb-4">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${theme.badge}`}
          >
            <CategoryIcon className="h-3 w-3" />
            {theme.label}
          </span>

          <div className="flex items-center gap-2">
            {sellingFast && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Selling fast
              </span>
            )}
            <span className="font-mono text-[11px] font-medium text-slate-400">
              {event.event_code}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-3.5">
          {dateParts && (
            <div className="flex w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 py-1.5 text-center">
              <span className="text-[10px] font-bold tracking-wider text-slate-500">
                {dateParts.month}
              </span>
              <span className="font-mono text-base font-bold leading-tight text-slate-900">
                {dateParts.day}
              </span>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-indigo-700">
              {event.name}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{event.venue}</span>
            </p>
          </div>
        </div>

        <dl className="mt-4 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <dd>{formatEventDate(event.event_datetime)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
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
        <span className="-ml-8 h-5 w-5 rounded-full border border-slate-200/90 bg-slate-50" />
        <div className="w-full border-t border-dashed border-slate-200" />
        <span className="-mr-8 h-5 w-5 rounded-full border border-slate-200/90 bg-slate-50" />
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
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-2xs transition-all duration-200 hover:bg-indigo-600 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none"
        >
          {buttonLabel}
          {!disabled && <ArrowUpRight className="h-4 w-4" />}
        </button>
      </div>
    </article>
  );
}
