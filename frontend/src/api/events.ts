import { apiRequest } from "./client";
import type { EventItem, EventPayload, EventSearchFilters } from "../types";

export function fetchUpcomingEvents(): Promise<EventItem[]> {
  return apiRequest<EventItem[]>("/api/events");
}

export function searchEvents(filters: EventSearchFilters): Promise<EventItem[]> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.set(key, String(value).trim());
    }
  }
  const qs = params.toString();
  return apiRequest<EventItem[]>(qs ? `/api/events/search?${qs}` : "/api/events/search");
}

export function createEvent(payload: EventPayload): Promise<EventItem> {
  return apiRequest<EventItem>("/api/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateEvent(eventId: number, payload: EventPayload): Promise<EventItem> {
  return apiRequest<EventItem>(`/api/events/${eventId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteEvent(eventId: number): Promise<void> {
  return apiRequest<void>(`/api/events/${eventId}`, {
    method: "DELETE",
  });
}

export function addEventSeats(eventId: number, seats: number): Promise<EventItem> {
  return apiRequest<EventItem>(`/api/events/${eventId}/add-seats`, {
    method: "POST",
    body: JSON.stringify({ seats }),
  });
}
