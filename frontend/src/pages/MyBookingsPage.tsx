import { useEffect, useState } from "react";
import { cancelBooking, fetchMyBookings } from "../api/bookings";
import { ApiError } from "../api/client";
import type { BookingItem } from "../types";
import { formatEventDate, formatPrice, hasEventStarted } from "../utils/format";

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchMyBookings()
      .then((data) => {
        if (!cancelled) setBookings(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Failed to load bookings.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCancel(bookingId: number) {
    setError(null);
    setNotice(null);
    setCancellingId(bookingId);
    try {
      const updated = await cancelBooking(bookingId);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
      setNotice(`Booking for ${updated.event.name} has been cancelled.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cancel booking.");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">My Bookings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your reservations and cancel upcoming tickets before the event starts.
        </p>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">You have no bookings yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            Explore upcoming events to book your first tickets.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const canCancel =
              booking.status === "confirmed" &&
              !hasEventStarted(booking.event.event_datetime);

            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">
                      {booking.event.event_code}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        booking.status === "confirmed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <h2 className="text-lg font-semibold text-slate-900">{booking.event.name}</h2>
                  <p className="text-sm text-slate-600">
                    {booking.event.venue} · {formatEventDate(booking.event.event_datetime)}
                  </p>
                  <p className="text-xs text-slate-500">
                    Booked on {formatEventDate(booking.booked_at)} · {booking.tickets} ticket
                    {booking.tickets > 1 ? "s" : ""} · Total{" "}
                    <span className="font-semibold text-slate-800">
                      {formatPrice(booking.total_price)}
                    </span>
                  </p>
                </div>

                {canCancel && (
                  <button
                    type="button"
                    disabled={cancellingId === booking.id}
                    onClick={() => handleCancel(booking.id)}
                    className="self-start rounded-lg border border-rose-300 px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-60 sm:self-center"
                  >
                    {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
