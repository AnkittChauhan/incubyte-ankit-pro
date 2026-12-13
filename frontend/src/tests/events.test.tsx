import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import * as authApi from "../api/auth";
import * as bookingsApi from "../api/bookings";
import * as eventsApi from "../api/events";
import { AuthProvider } from "../context/AuthContext";
import type { EventItem } from "../types";

vi.mock("../api/auth", () => ({
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  fetchCurrentUser: vi.fn(),
}));

vi.mock("../api/events", () => ({
  fetchUpcomingEvents: vi.fn(),
  searchEvents: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
  addEventSeats: vi.fn(),
}));

vi.mock("../api/bookings", () => ({
  bookEventTickets: vi.fn(),
  fetchMyBookings: vi.fn(),
  cancelBooking: vi.fn(),
}));

function makeEvent(overrides: Partial<EventItem> = {}): EventItem {
  return {
    id: 1,
    event_code: "EVT-101",
    name: "Jazz Live",
    venue: "Blue Note",
    category: "concert",
    event_datetime: "2027-05-10T19:00:00Z",
    ticket_price: "50.00",
    seats_available: 12,
    created_at: "2026-12-13T10:00:00Z",
    updated_at: "2026-12-13T10:00:00Z",
    ...overrides,
  };
}

function renderAuthenticatedDashboard() {
  localStorage.setItem("ticketdesk_token", "valid-jwt");
  vi.mocked(authApi.fetchCurrentUser).mockResolvedValueOnce({
    id: 1,
    name: "Ankit",
    email: "ankit@example.com",
    role: "user",
    created_at: "2026-12-13T10:00:00Z",
  });

  return render(
    <MemoryRouter initialEntries={["/"]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("Events dashboard and booking flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("renders upcoming events and disables Book button for sold out or started events", async () => {
    vi.mocked(eventsApi.fetchUpcomingEvents).mockResolvedValueOnce([
      makeEvent({ id: 1, name: "Open Concert", seats_available: 8 }),
      makeEvent({ id: 2, name: "Packed Show", seats_available: 0 }),
      makeEvent({
        id: 3,
        name: "Started Gala",
        event_datetime: "2020-01-01T10:00:00Z",
        seats_available: 5,
      }),
    ]);

    renderAuthenticatedDashboard();

    await waitFor(() => {
      expect(screen.getByText("Open Concert")).toBeInTheDocument();
    });

    expect(screen.getByRole("button", { name: /^book$/i })).toBeEnabled();
    expect(screen.getByRole("button", { name: /sold out/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /started/i })).toBeDisabled();
  });

  it("submits search filters and books tickets with live seat updates", async () => {
    const openEvent = makeEvent({ id: 10, name: "Tech Summit", seats_available: 5, ticket_price: "40.00" });
    vi.mocked(eventsApi.fetchUpcomingEvents).mockResolvedValueOnce([openEvent]);
    vi.mocked(eventsApi.searchEvents).mockResolvedValueOnce([openEvent]);
    vi.mocked(bookingsApi.bookEventTickets).mockResolvedValueOnce({
      id: 99,
      user_id: 1,
      event_id: 10,
      tickets: 2,
      total_price: "80.00",
      booked_at: "2026-12-13T12:00:00Z",
      status: "confirmed",
      cancelled_at: null,
      event: {
        id: 10,
        event_code: openEvent.event_code,
        name: openEvent.name,
        venue: openEvent.venue,
        category: openEvent.category,
        event_datetime: openEvent.event_datetime,
        ticket_price: openEvent.ticket_price,
      },
    });

    const user = userEvent.setup();
    renderAuthenticatedDashboard();

    await waitFor(() => {
      expect(screen.getByText("Tech Summit")).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/event name/i), "Tech");
    await user.click(screen.getByRole("button", { name: /search/i }));

    await waitFor(() => {
      expect(eventsApi.searchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Tech" }),
      );
    });

    await user.click(screen.getByRole("button", { name: /^book$/i }));
    const ticketInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(ticketInput);
    await user.type(ticketInput, "1");
    await user.click(screen.getByRole("button", { name: /increase tickets/i }));
    expect(screen.getByText("$80.00")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /confirm booking/i }));

    await waitFor(() => {
      expect(bookingsApi.bookEventTickets).toHaveBeenCalledWith(10, 2);
    });
    expect(screen.getByText(/3 seats available/i)).toBeInTheDocument();
  });

  it("triggers category search when clicking a quick category chip", async () => {
    const concert = makeEvent({ id: 20, name: "Symphony", category: "concert" });
    vi.mocked(eventsApi.fetchUpcomingEvents).mockResolvedValueOnce([concert]);
    vi.mocked(eventsApi.searchEvents).mockResolvedValueOnce([concert]);

    const user = userEvent.setup();
    renderAuthenticatedDashboard();

    await waitFor(() => {
      expect(screen.getByText("Symphony")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /^concert$/i }));
    await waitFor(() => {
      expect(eventsApi.searchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ category: "concert" }),
      );
    });
  });
});
