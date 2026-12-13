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

  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="animate-fade-up flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
            Digital Passes
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
            My Bookings
          </h1>
          <p className="mt-1 text-sm font-medium text-black/60">
            Review your reservations and cancel upcoming passes before the event starts.
          </p>
        </div>
        {!loading && bookings.length > 0 && (
          <p className="font-mono text-xs font-semibold text-orange-600">
            {confirmedCount} active pass{confirmedCount === 1 ? "" : "es"}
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
            <div key={n} className="skeleton-shimmer h-32 rounded-2xl border-2 border-orange-100" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="animate-fade-up rounded-2xl border-2 border-dashed border-orange-200 bg-white/90 p-12 text-center">
          <Ticket className="mx-auto h-8 w-8 text-orange-300" />
          <p className="mt-3 text-sm font-semibold text-black/80">You have no bookings yet.</p>
          <p className="mt-1 text-xs text-black/55">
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
            const CategoryIcon = theme.Icon;

            return (
              <article
                key={booking.id}
                style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
                className="animate-fade-up relative flex flex-col overflow-hidden rounded-2xl border-2 border-orange-200/80 bg-white/95 shadow-sm transition-all duration-200 hover:border-orange-400 hover:shadow-lg sm:flex-row"
              >
                {/* Left status bar */}
                <div
                  className={`h-1.5 w-full sm:h-auto sm:w-2 ${
                    isConfirmed ? "bg-orange-500" : "bg-black/20"
                  }`}
                />

                {/* Main pass info */}
                <div className="flex-1 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-bold text-orange-600">
                      <CategoryIcon className="h-3 w-3" />
                      {theme.label}
                    </span>
                    <span className="font-mono text-xs text-black/50">
                      {booking.event.event_code}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        isConfirmed
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                          : "bg-black/5 text-black/55"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <h2 className="mt-2.5 text-lg font-bold text-black">{booking.event.name}</h2>

                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-black/65">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-orange-400" />
                      {booking.event.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-orange-400" />
                      {formatEventDate(booking.event.event_datetime)}
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs text-black/50">
                    Booked on {formatEventDate(booking.booked_at)} · Ref{" "}
                    <span className="font-mono font-semibold text-black/75">
                      #TD-{String(booking.id).padStart(4, "0")}
                    </span>
                  </p>
                </div>

                {/* High-contrast dark charcoal ticket stub */}
                <div className="flex items-center justify-between gap-4 border-t-2 border-dashed border-white/25 bg-black/90 p-5 text-white sm:w-56 sm:flex-col sm:items-end sm:justify-center sm:border-t-0 sm:border-l-2">
                  <div className="sm:text-right">
                    <p className="text-xs font-medium text-orange-300">
                      {booking.tickets} ticket{booking.tickets > 1 ? "s" : ""}
                    </p>
                    <p className="font-mono text-xl font-bold text-white">
                      {formatPrice(booking.total_price)}
                    </p>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="rounded-md border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:border-orange-400 hover:bg-orange-500 active:scale-[0.98] disabled:opacity-60"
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
