import { Calendar, MapPin, Minus, Plus, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ApiError } from "../api/client";
import type { EventItem } from "../types";
import { getCategoryTheme } from "../utils/categories";
import { formatEventDate, formatPrice } from "../utils/format";
import { ToastBanner } from "./ToastBanner";

interface BookingModalProps {
  event: EventItem;
  onConfirm: (eventId: number, tickets: number) => Promise<void>;
  onClose: () => void;
}

export function BookingModal({ event, onConfirm, onClose }: BookingModalProps) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const theme = getCategoryTheme(event.category);
  const unitPrice = Number(event.ticket_price);
  const estimatedTotal = Number.isFinite(unitPrice) ? unitPrice * tickets : 0;

  function adjustTickets(delta: number) {
    setError(null);
    setTickets((prev) => {
      const next = (Number.isInteger(prev) ? prev : 1) + delta;
      return Math.min(event.seats_available, Math.max(1, next));
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!Number.isInteger(tickets) || tickets < 1) {
      setError("Please select at least 1 ticket.");
      return;
    }
    if (tickets > event.seats_available) {
      setError(`Only ${event.seats_available} seats available.`);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(event.id, tickets);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not complete booking.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 px-4 backdrop-blur-xs"
    >
      <div className="animate-modal-in w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
        <div className={`h-1.5 w-full ${theme.accentBar}`} />

        <div className="border-b border-slate-100 px-6 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${theme.badge}`}>
                  {theme.label}
                </span>
                <span className="font-mono text-xs text-slate-400">{event.event_code}</span>
              </div>
              <h2 id="booking-modal-title" className="mt-2 text-lg font-bold text-slate-900">
                Book tickets
              </h2>
              <p className="text-sm text-slate-600">{event.name}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking dialog"
              className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-1.5 rounded-2xl border border-slate-200/70 bg-slate-50 p-3.5 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-400" />
              {event.venue}
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              {formatEventDate(event.event_datetime)}
            </p>
            <p className="pt-1 text-xs font-semibold text-slate-700">
              {event.seats_available} seats left · {formatPrice(event.ticket_price)} each
            </p>
          </div>

          {error && (
            <div className="mt-4">
              <ToastBanner variant="error" message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div>
              <label htmlFor="ticket-count" className="block text-sm font-medium text-slate-700">
                Number of tickets
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease tickets"
                  disabled={tickets <= 1}
                  onClick={() => adjustTickets(-1)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 active:scale-95 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="ticket-count"
                  type="number"
                  min={1}
                  max={event.seats_available}
                  step={1}
                  required
                  value={tickets}
                  onChange={(e) => setTickets(Number(e.target.value))}
                  className="h-10 flex-1 rounded-xl border border-slate-300 bg-slate-50/50 px-3 text-center font-mono text-sm font-semibold text-slate-900 outline-none focus:border-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/10"
                />
                <button
                  type="button"
                  aria-label="Increase tickets"
                  disabled={tickets >= event.seats_available}
                  onClick={() => adjustTickets(1)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 active:scale-95 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3">
              <span className="text-sm font-medium text-slate-600">Total price</span>
              <span className="font-mono text-xl font-bold text-slate-900">
                {formatPrice(estimatedTotal)}
              </span>
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-600 active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? "Booking..." : "Confirm booking"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
