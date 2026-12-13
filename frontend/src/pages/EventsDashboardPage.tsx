import { CalendarRange, Ticket } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { bookEventTickets } from "../api/bookings";
import { ApiError } from "../api/client";
import { fetchUpcomingEvents, searchEvents } from "../api/events";
import { BookingModal } from "../components/BookingModal";
import { EventCard } from "../components/EventCard";
import { PixelCard } from "../components/PixelCard";
import { RotatingWord } from "../components/RotatingWord";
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
    <main className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
      {/* Suryamap-style Open Hero over Dot-Grid */}
      <section className="animate-fade-up flex flex-col items-center justify-between gap-6 pt-2 text-center lg:flex-row lg:items-end lg:text-left">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
            <span className="wordmark-gradient text-3xl font-extrabold tracking-tight sm:text-5xl">
              TicketDesk
            </span>
            <RotatingWord words={["-Live Events", "-Box Office", "-Seat Pass"]} />
          </div>

          <h1 className="text-xl font-bold tracking-tight text-black sm:text-2xl">
            Upcoming Events
          </h1>
          <p className="max-w-xl text-sm font-medium text-black/60">
            Browse, filter, and reserve seats for upcoming concerts, conferences, sports, and
            theatre.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <PixelCard className="min-w-[136px] px-4 py-3 text-left">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-orange-400">
              <CalendarRange className="h-3.5 w-3.5" />
              Shows Listed
            </p>
            <p className="mt-0.5 font-mono text-xl font-bold text-white">{events.length}</p>
          </PixelCard>

          <PixelCard className="min-w-[136px] px-4 py-3 text-left">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-orange-400">
              <Ticket className="h-3.5 w-3.5" />
              Open Seats
            </p>
            <p className="mt-0.5 font-mono text-xl font-bold text-white">{totalSeatsOpen}</p>
          </PixelCard>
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
              className="skeleton-shimmer h-64 rounded-2xl border-2 border-orange-100"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="animate-fade-up rounded-2xl border-2 border-dashed border-orange-200 bg-white/90 p-12 text-center">
          <p className="text-sm font-semibold text-black/80">No matching events found.</p>
          <p className="mt-1 text-xs text-black/55">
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
