import { ArrowRight, Calendar, MapPin, Users } from "lucide-react";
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
      className="animate-fade-up group relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-orange-200/80 bg-white/95 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-400 hover:shadow-xl"
    >
      {/* Card body */}
      <div className="flex-1 p-6 pb-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-500 transition-transform duration-200 group-hover:scale-105">
              <CategoryIcon className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
                {theme.label}
              </p>
              <p className="font-mono text-[11px] text-black/45">{event.event_code}</p>
            </div>
          </div>

          {sellingFast && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-300 bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
              Selling fast
            </span>
          )}
        </div>

        <div className="mt-4 flex items-start gap-3.5">
          {dateParts && (
            <div className="flex w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-orange-200 bg-orange-50/60 py-1.5 text-center">
              <span className="text-[10px] font-bold tracking-wider text-orange-600">
                {dateParts.month}
              </span>
              <span className="font-mono text-base font-bold leading-tight text-black">
                {dateParts.day}
              </span>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold leading-snug tracking-tight text-black transition-colors group-hover:text-orange-600">
              {event.name}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-black/60">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-400" />
              <span className="truncate">{event.venue}</span>
            </p>
          </div>
        </div>

        <dl className="mt-4 space-y-1.5 text-xs text-black/65">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-orange-400" />
            <dd>{formatEventDate(event.event_datetime)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 shrink-0 text-orange-400" />
            <dd>
              {soldOut ? (
                <span className="font-semibold text-rose-600">0 seats left</span>
              ) : (
                <span className="font-medium text-black/75">
                  {event.seats_available} seats available
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      {/* Dashed ticket divider */}
      <div className="relative flex items-center px-6">
        <span className="-ml-9 h-5 w-5 rounded-full border-2 border-orange-200/80 bg-white" />
        <div className="w-full border-t-2 border-dashed border-orange-200/70" />
        <span className="-mr-9 h-5 w-5 rounded-full border-2 border-orange-200/80 bg-white" />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-black/45">
            Ticket price
          </p>
          <p className="font-mono text-lg font-bold text-black">
            {formatPrice(event.ticket_price)}
          </p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-orange-600 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-black/10 disabled:text-black/40"
        >
          {buttonLabel}
          {!disabled && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </article>
  );
}
