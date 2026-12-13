import { X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ApiError } from "../api/client";
import type { EventItem } from "../types";
import { ToastBanner } from "./ToastBanner";

interface AddSeatsModalProps {
  event: EventItem;
  onAddSeats: (eventId: number, seats: number) => Promise<void>;
  onClose: () => void;
}

export function AddSeatsModal({ event, onAddSeats, onClose }: AddSeatsModalProps) {
  const [seats, setSeats] = useState(25);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!Number.isInteger(seats) || seats < 1) {
      setError("Please enter a whole number of at least 1 seat.");
      return;
    }

    setSubmitting(true);
    try {
      await onAddSeats(event.id, seats);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add seats.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-seats-title"
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-xs"
    >
      <div className="animate-modal-in w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 bg-slate-950 px-6 py-4 text-white">
          <div>
            <h2 id="add-seats-title" className="text-lg font-bold">
              Add seats
            </h2>
            <p className="mt-0.5 text-sm text-slate-300">{event.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add seats dialog"
            className="rounded-xl bg-white/10 p-1.5 text-white transition hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600">
            Current seats available:{" "}
            <span className="font-mono font-bold text-slate-900">{event.seats_available}</span>
          </p>

          {error && (
            <div className="mt-3">
              <ToastBanner variant="error" message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="extra-seats" className="block text-sm font-medium text-slate-700">
                Seats to add
              </label>
              <input
                id="extra-seats"
                type="number"
                min={1}
                step={1}
                required
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            <div className="flex justify-end gap-2">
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
                {submitting ? "Adding..." : "Add seats"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
