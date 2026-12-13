import {
  CalendarDays,
  CheckCircle2,
  Pencil,
  Plus,
  PlusCircle,
  Ticket,
  Trash2,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ApiError } from "../api/client";
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  searchEvents,
  updateEvent,
} from "../api/events";
import { AddSeatsModal } from "../components/AddSeatsModal";
import { EventFormModal } from "../components/EventFormModal";
import { PixelCard } from "../components/PixelCard";
import { ToastBanner } from "../components/ToastBanner";
import type { EventItem, EventPayload } from "../types";
import { getCategoryTheme } from "../utils/categories";
import { formatEventDate, formatPrice, hasEventStarted } from "../utils/format";

export function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    searchEvents({})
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

  async function handleSaveEvent(payload: EventPayload, eventId?: number) {
    setError(null);
    if (eventId) {
      const updated = await updateEvent(eventId, payload);
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? updated : ev)));
      setEditingEvent(null);
      setNotice(`Updated "${updated.name}".`);
    } else {
      const created = await createEvent(payload);
      setEvents((prev) => [...prev, created]);
      setShowCreateModal(false);
      setNotice(`Created "${created.name}".`);
    }
  }

  async function handleAddSeats(eventId: number, seats: number) {
    const updated = await addEventSeats(eventId, seats);
    setEvents((prev) => prev.map((ev) => (ev.id === eventId ? updated : ev)));
    setSeatsTarget(null);
    setNotice(`Added ${seats} seats to "${updated.name}".`);
  }

  async function handleDelete(event: EventItem) {
    setError(null);
    setNotice(null);
    try {
      await deleteEvent(event.id);
      setEvents((prev) => prev.filter((ev) => ev.id !== event.id));
      setConfirmDeleteId(null);
      setNotice(`Deleted "${event.name}".`);
    } catch (err) {
      setConfirmDeleteId(null);
      setError(err instanceof ApiError ? err.message : "Could not delete event.");
    }
  }

  const upcomingCount = events.filter((ev) => !hasEventStarted(ev.event_datetime)).length;
  const totalSeats = events.reduce((sum, ev) => sum + Math.max(0, ev.seats_available), 0);
  const soldOutCount = events.filter((ev) => ev.seats_available === 0).length;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="animate-fade-up flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
            Admin Console
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
            Manage Events
          </h1>
          <p className="mt-1 text-sm font-medium text-black/60">
            Create events, update details, top up seat capacity, or remove unused events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 self-start rounded-md bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-orange-600 active:scale-[0.98] sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          New Event
        </button>
      </div>

      {/* High-contrast PixelCard KPI summary */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <PixelCard className="animate-fade-up p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-orange-400">
            <CalendarDays className="h-3.5 w-3.5" />
            Total Events
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">{events.length}</p>
        </PixelCard>
        <PixelCard className="animate-fade-up p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-orange-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Upcoming
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">{upcomingCount}</p>
        </PixelCard>
        <PixelCard className="animate-fade-up p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-orange-400">
            <Users className="h-3.5 w-3.5" />
            Open Seats
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">{totalSeats}</p>
        </PixelCard>
        <PixelCard className="animate-fade-up p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-orange-400">
            <Ticket className="h-3.5 w-3.5" />
            Sold Out
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-white">{soldOutCount}</p>
        </PixelCard>
      </section>

      {notice && (
        <ToastBanner variant="success" message={notice} onDismiss={() => setNotice(null)} />
      )}

      {error && <ToastBanner variant="error" message={error} onDismiss={() => setError(null)} />}

      {loading ? (
        <div className="skeleton-shimmer h-48 rounded-2xl border-2 border-orange-100" />
      ) : events.length === 0 ? (
        <div className="animate-fade-up rounded-2xl border-2 border-dashed border-orange-200 bg-white/90 p-10 text-center">
          <p className="text-sm font-semibold text-black/75">No events created yet.</p>
        </div>
      ) : (
        <div className="animate-fade-up overflow-x-auto rounded-2xl border-2 border-orange-200/80 bg-white/95 shadow-lg">
          <table className="min-w-full divide-y divide-orange-100 text-left text-sm">
            <thead className="bg-orange-50/50 text-xs font-bold uppercase tracking-wider text-black/55">
              <tr>
                <th className="px-4 py-3.5">Code</th>
                <th className="px-4 py-3.5">Event</th>
                <th className="px-4 py-3.5">Date &amp; Time</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Seats</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-100/70">
              {events.map((event) => {
                const theme = getCategoryTheme(event.category);
                const confirming = confirmDeleteId === event.id;

                return (
                  <tr key={event.id} className="transition hover:bg-orange-50/35">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-black/60">
                      {event.event_code}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-black">{event.name}</p>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-black/55">
                        <span>{event.venue}</span>
                        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-600">
                          {theme.label}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-black/70">
                      {formatEventDate(event.event_datetime)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-black">
                      {formatPrice(event.ticket_price)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono font-semibold text-black/80">
                      {event.seats_available}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSeatsTarget(event)}
                          className="inline-flex items-center gap-1 rounded-md border border-black/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-black/75 transition hover:border-orange-400 hover:text-orange-600 active:scale-[0.97]"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          Add seats
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingEvent(event)}
                          className="inline-flex items-center gap-1 rounded-md border border-black/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-black/75 transition hover:border-orange-400 hover:text-orange-600 active:scale-[0.97]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        {confirming ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(event)}
                              className="rounded-md bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
                            >
                              Confirm delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-md border border-black/15 px-2 py-1.5 text-xs font-semibold text-black/70 hover:bg-black/5"
                            >
                              Keep
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(event.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 active:scale-[0.97]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showCreateModal && (
        <EventFormModal onSave={handleSaveEvent} onClose={() => setShowCreateModal(false)} />
      )}

      {editingEvent && (
        <EventFormModal
          initialEvent={editingEvent}
          onSave={handleSaveEvent}
          onClose={() => setEditingEvent(null)}
        />
      )}

      {seatsTarget && (
        <AddSeatsModal
          event={seatsTarget}
          onAddSeats={handleAddSeats}
          onClose={() => setSeatsTarget(null)}
        />
      )}
    </main>
  );
}
