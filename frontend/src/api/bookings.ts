import { apiRequest } from "./client";
import type { BookingItem } from "../types";

export function bookEventTickets(eventId: number, tickets: number): Promise<BookingItem> {
  return apiRequest<BookingItem>(`/api/events/${eventId}/book`, {
    method: "POST",
    body: JSON.stringify({ tickets }),
  });
}

export function fetchMyBookings(): Promise<BookingItem[]> {
  return apiRequest<BookingItem[]>("/api/bookings/me");
}

export function cancelBooking(bookingId: number): Promise<BookingItem> {
  return apiRequest<BookingItem>(`/api/bookings/${bookingId}/cancel`, {
    method: "POST",
  });
}
