import { CalendarRange, Sparkles, Ticket } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { bookEventTickets } from "../api/bookings";
import { ApiError } from "../api/client";
import { fetchUpcomingEvents, searchEvents } from "../api/events";
import { BookingModal } from "../components/BookingModal";
import { EventCard } from "../components/EventCard";
import { SearchFilterBar } from "../components/SearchFilterBar";
import { ToastBanner } from "../components/ToastBanner";
import type { EventItem, EventSearchFilters } from "../types";

export function EventsDashboardPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const loadUpcoming = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUpcomingEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load events.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchUpcomingEvents()
      .then((data) => {
        if (!cancelled) setEvents(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Failed to load events.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSearch(filters: EventSearchFilters) {
    const hasFilter = Object.values(filters).some(Boolean);
    if (!hasFilter) {
      await loadUpcoming();
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await searchEvents(filters);
      setEvents(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Search failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmBooking(eventId: number, tickets: number) {
    const booking = await bookEventTickets(eventId, tickets);
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, seats_available: Math.max(0, ev.seats_available - tickets) }
          : ev,
      ),
    );
    setSelectedEvent(null);
    setNotice(
      `Booked ${booking.tickets} ticket${booking.tickets > 1 ? "s" : ""} for ${booking.event.name}.`,
    );
  }

  const totalSeatsOpen = events.reduce((acc, ev) => acc + Math.max(0, ev.seats_available), 0);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      {/* Compact Editorial Header */}
      <section className="animate-fade-up rounded-3xl border border-slate-200/90 bg-white px-6 py-7 shadow-2xs sm:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              <Sparkles className="h-3 w-3 text-indigo-600" />
              Live Box Office
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Upcoming Events
            </h1>
            <p className="mt-1 max-w-xl text-sm text-slate-600">
              Browse, filter, and reserve seats for upcoming concerts, conferences, sports, and
              theatre.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-2.5">
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                <CalendarRange className="h-3.5 w-3.5 text-slate-400" />
                Shows Listed
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold text-slate-900">{events.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-2.5">
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                <Ticket className="h-3.5 w-3.5 text-slate-400" />
                Open Seats
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold text-slate-900">{totalSeatsOpen}</p>
            </div>
          </div>
        </div>
      </section>

      <SearchFilterBar onSearch={handleSearch} onReset={loadUpcoming} loading={loading} />

      {notice && (
        <ToastBanner variant="success" message={notice} onDismiss={() => setNotice(null)} />
      )}

      {error && <ToastBanner variant="error" message={error} onDismiss={() => setError(null)} />}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="skeleton-shimmer h-64 rounded-2xl border border-slate-200/80"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="animate-fade-up rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-semibold text-slate-700">No matching events found.</p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your filters or selecting another category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event, index) => (
            <EventCard key={event.id} event={event} index={index} onBook={setSelectedEvent} />
          ))}
        </div>
      )}

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onConfirm={handleConfirmBooking}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </main>
  );
}
