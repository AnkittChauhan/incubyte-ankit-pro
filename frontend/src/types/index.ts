export type UserRole = "user" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface EventItem {
  id: number;
  event_code: string;
  name: string;
  venue: string;
  category: string;
  event_datetime: string;
  ticket_price: string;
  seats_available: number;
  created_at: string;
  updated_at: string;
}

export interface EventPayload {
  event_code: string;
  name: string;
  venue: string;
  category: string;
  event_datetime: string;
  ticket_price: string;
  seats_available: number;
}

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  start_date?: string;
  end_date?: string;
  min_price?: string;
  max_price?: string;
  upcoming_only?: boolean;
}

export type BookingStatus = "confirmed" | "cancelled";

export interface BookingEventSummary {
  id: number;
  event_code: string;
  name: string;
  venue: string;
  category: string;
  event_datetime: string;
  ticket_price: string;
}

export interface BookingItem {
  id: number;
  user_id: number;
  event_id: number;
  tickets: number;
  total_price: string;
  booked_at: string;
  status: BookingStatus;
  cancelled_at: string | null;
  event: BookingEventSummary;
}
