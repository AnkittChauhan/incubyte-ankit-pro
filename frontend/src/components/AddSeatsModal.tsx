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
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-xs"
    >
      <div className="animate-modal-in w-full max-w-sm overflow-hidden rounded-2xl border-2 border-orange-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-orange-100 px-6 py-4">
          <div>
            <h2 id="add-seats-title" className="text-lg font-bold text-black">
              Add seats
            </h2>
            <p className="mt-0.5 text-sm text-black/60">{event.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add seats dialog"
            className="rounded-md p-1.5 text-black/45 transition hover:bg-orange-50 hover:text-orange-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <p className="rounded-lg border border-orange-200/80 bg-orange-50/40 px-3.5 py-2.5 text-sm text-black/70">
            Current seats available:{" "}
            <span className="font-mono font-bold text-black">{event.seats_available}</span>
          </p>

          {error && (
            <div className="mt-3">
              <ToastBanner variant="error" message={error} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="extra-seats" className="block text-sm font-semibold text-black/80">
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
                className="mt-1.5 w-full rounded-lg border border-black/15 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-400/20"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-black/15 bg-white px-4 py-2 text-sm font-semibold text-black/75 transition hover:border-orange-400 hover:text-orange-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-orange-500 px-5 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-orange-600 active:scale-[0.98] disabled:opacity-60"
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
