import { X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ApiError } from "../api/client";
import type { EventItem, EventPayload } from "../types";
import { toDatetimeLocalValue } from "../utils/format";
import { ToastBanner } from "./ToastBanner";

interface EventFormModalProps {
  initialEvent?: EventItem | null;
  onSave: (payload: EventPayload, eventId?: number) => Promise<void>;
  onClose: () => void;
}

const CATEGORIES = ["concert", "conference", "sports", "theatre", "workshop"];

export function EventFormModal({ initialEvent, onSave, onClose }: EventFormModalProps) {
  const isEditing = Boolean(initialEvent);

  const [eventCode, setEventCode] = useState(initialEvent?.event_code ?? "");
  const [name, setName] = useState(initialEvent?.name ?? "");
  const [venue, setVenue] = useState(initialEvent?.venue ?? "");
  const [category, setCategory] = useState(initialEvent?.category ?? "concert");
  const [eventDatetime, setEventDatetime] = useState(
    initialEvent ? toDatetimeLocalValue(initialEvent.event_datetime) : "",
  );
  const [ticketPrice, setTicketPrice] = useState(initialEvent?.ticket_price ?? "25.00");
  const [seatsAvailable, setSeatsAvailable] = useState(
    initialEvent ? String(initialEvent.seats_available) : "100",
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const seatsNum = Number(seatsAvailable);
    if (!Number.isInteger(seatsNum) || seatsNum < 0) {
      setError("Seats available must be a whole number of 0 or more.");
      return;
    }

    const parsedDate = new Date(eventDatetime);
    if (Number.isNaN(parsedDate.getTime())) {
      setError("Please select a valid date and time.");
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          event_code: eventCode.trim(),
          name: name.trim(),
          venue: venue.trim(),
          category: category.trim(),
          event_datetime: parsedDate.toISOString(),
          ticket_price: Number(ticketPrice).toFixed(2),
          seats_available: seatsNum,
        },
        initialEvent?.id,
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save event.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-form-title"
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-xs"
    >
      <div className="animate-modal-in w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-950 px-6 py-4 text-white">
          <h2 id="event-form-title" className="text-lg font-bold">
            {isEditing ? "Edit event" : "Create new event"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close event dialog"
            className="rounded-xl bg-white/10 p-1.5 text-white transition hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4">
              <ToastBanner variant="error" message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="evt-code" className="block text-xs font-medium text-slate-700">
                  Event code
                </label>
                <input
                  id="evt-code"
                  type="text"
                  required
                  value={eventCode}
                  onChange={(e) => setEventCode(e.target.value)}
                  placeholder="EVT-2026"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <label htmlFor="evt-category" className="block text-xs font-medium text-slate-700">
                  Category
                </label>
                <select
                  id="evt-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="evt-name" className="block text-xs font-medium text-slate-700">
                Event name
              </label>
              <input
                id="evt-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Annual Tech Conference"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            <div>
              <label htmlFor="evt-venue" className="block text-xs font-medium text-slate-700">
                Venue
              </label>
              <input
                id="evt-venue"
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="City Convention Center"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="evt-datetime" className="block text-xs font-medium text-slate-700">
                  Date &amp; time
                </label>
                <input
                  id="evt-datetime"
                  type="datetime-local"
                  required
                  value={eventDatetime}
                  onChange={(e) => setEventDatetime(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-2.5 py-2 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <label htmlFor="evt-price" className="block text-xs font-medium text-slate-700">
                  Ticket price
                </label>
                <input
                  id="evt-price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={ticketPrice}
                  onChange={(e) => setTicketPrice(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <label htmlFor="evt-seats" className="block text-xs font-medium text-slate-700">
                  Seats available
                </label>
                <input
                  id="evt-seats"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={seatsAvailable}
                  onChange={(e) => setSeatsAvailable(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3">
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
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? "Saving..." : isEditing ? "Save changes" : "Create event"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
