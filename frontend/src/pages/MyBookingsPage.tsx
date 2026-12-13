import { Calendar, MapPin, Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { cancelBooking, fetchMyBookings } from "../api/bookings";
import { ApiError } from "../api/client";
import { ToastBanner } from "../components/ToastBanner";
import type { BookingItem } from "../types";
import { getCategoryTheme } from "../utils/categories";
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
      <div className="animate-fade-up flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review your digital passes and cancel upcoming tickets before the event starts.
          </p>
        </div>
        {!loading && bookings.length > 0 && (
          <p className="font-mono text-xs text-slate-500">
            {bookings.filter((b) => b.status === "confirmed").length} active pass
            {bookings.filter((b) => b.status === "confirmed").length === 1 ? "" : "es"}
          </p>
        )}
      </div>

      {notice && (
        <ToastBanner variant="success" message={notice} onDismiss={() => setNotice(null)} />
      )}

      {error && <ToastBanner variant="error" message={error} onDismiss={() => setError(null)} />}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="skeleton-shimmer h-32 rounded-2xl border border-slate-200/80" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="animate-fade-up rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Ticket className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">You have no bookings yet.</p>
          <p className="mt-1 text-xs text-slate-500">
            Explore upcoming events to reserve your first tickets.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking, index) => {
            const canCancel =
              booking.status === "confirmed" && !hasEventStarted(booking.event.event_datetime);
            const isConfirmed = booking.status === "confirmed";
            const theme = getCategoryTheme(booking.event.category);

            return (
              <article
                key={booking.id}
                style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
                className="animate-fade-up relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:border-slate-300 hover:shadow-md sm:flex-row"
              >
                {/* Left status rail */}
                <div
                  className={`h-1.5 w-full sm:h-auto sm:w-2 ${
                    isConfirmed ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                />

                {/* Main pass info */}
                <div className="flex-1 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${theme.badge}`}>
                      {theme.label}
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      {booking.event.event_code}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        isConfirmed
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <h2 className="mt-2.5 text-lg font-bold text-slate-900">{booking.event.name}</h2>

                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {booking.event.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      {formatEventDate(booking.event.event_datetime)}
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs text-slate-500">
                    Booked on {formatEventDate(booking.booked_at)} · Ref{" "}
                    <span className="font-mono text-slate-700">
                      #TD-{String(booking.id).padStart(4, "0")}
                    </span>
                  </p>
                </div>

                {/* Perforated stub section */}
                <div className="flex items-center justify-between gap-4 border-t border-dashed border-slate-200 bg-slate-50/70 p-5 sm:w-56 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:border-l">
                  <div className="sm:text-right">
                    <p className="text-xs font-medium text-slate-500">
                      {booking.tickets} ticket{booking.tickets > 1 ? "s" : ""}
                    </p>
                    <p className="font-mono text-xl font-bold text-slate-900">
                      {formatPrice(booking.total_price)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-700 shadow-2xs transition hover:bg-rose-50 active:scale-[0.98] disabled:opacity-60"
                    >
                      {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
