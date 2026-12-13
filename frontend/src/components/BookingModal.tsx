import { X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ApiError } from "../api/client";
import type { EventItem } from "../types";
import { formatEventDate, formatPrice } from "../utils/format";

interface BookingModalProps {
  event: EventItem;
  onConfirm: (eventId: number, tickets: number) => Promise<void>;
  onClose: () => void;
}

export function BookingModal({ event, onConfirm, onClose }: BookingModalProps) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const unitPrice = Number(event.ticket_price);
  const estimatedTotal = Number.isFinite(unitPrice) ? unitPrice * tickets : 0;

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="booking-modal-title" className="text-lg font-semibold text-slate-900">
              Book tickets
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">{event.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-600">
          <p>{event.venue}</p>
          <p className="mt-0.5">{formatEventDate(event.event_datetime)}</p>
          <p className="mt-1 font-medium text-slate-800">
            {event.seats_available} seats left · {formatPrice(event.ticket_price)} each
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="ticket-count" className="block text-sm font-medium text-slate-700">
              Number of tickets
            </label>
            <input
              id="ticket-count"
              type="number"
              min={1}
              max={event.seats_available}
              step={1}
              required
              value={tickets}
              onChange={(e) => setTickets(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-sm text-slate-600">Total price</span>
            <span className="text-lg font-semibold text-slate-900">
              {formatPrice(estimatedTotal)}
            </span>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? "Booking..." : "Confirm booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
