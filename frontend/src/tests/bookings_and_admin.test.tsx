import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import * as authApi from "../api/auth";
import * as bookingsApi from "../api/bookings";
import * as eventsApi from "../api/events";
import { AuthProvider } from "../context/AuthContext";
import type { BookingItem, EventItem, UserRole } from "../types";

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

function renderRoute(path: string, role: UserRole) {
  localStorage.setItem("ticketdesk_token", "valid-jwt");
  vi.mocked(authApi.fetchCurrentUser).mockResolvedValueOnce({
    id: 1,
    name: role === "admin" ? "Admin" : "User",
    email: `${role}@example.com`,
    role,
    created_at: "2026-12-13T10:00:00Z",
  });

  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("My Bookings and Admin Management UI", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("shows Cancel button only for upcoming confirmed bookings and updates status on cancel", async () => {
    const activeBooking: BookingItem = {
      id: 1,
      user_id: 1,
      event_id: 10,
      tickets: 2,
      total_price: "100.00",
      booked_at: "2026-12-13T10:00:00Z",
      status: "confirmed",
      cancelled_at: null,
      event: {
        id: 10,
        event_code: "UP-1",
        name: "Upcoming Rock Show",
        venue: "Main Arena",
        category: "concert",
        event_datetime: "2027-06-10T18:00:00Z",
        ticket_price: "50.00",
      },
    };
    const pastBooking: BookingItem = {
      ...activeBooking,
      id: 2,
      event_id: 11,
      event: {
        ...activeBooking.event,
        id: 11,
        event_code: "PAST-1",
        name: "Past Event",
        event_datetime: "2020-01-01T18:00:00Z",
      },
    };

    vi.mocked(bookingsApi.fetchMyBookings).mockResolvedValueOnce([activeBooking, pastBooking]);
    vi.mocked(bookingsApi.cancelBooking).mockResolvedValueOnce({
      ...activeBooking,
      status: "cancelled",
      cancelled_at: "2026-12-13T11:00:00Z",
    });

    const user = userEvent.setup();
    renderRoute("/bookings", "user");

    await waitFor(() => {
      expect(screen.getByText("Upcoming Rock Show")).toBeInTheDocument();
    });

    const cancelButtons = screen.getAllByRole("button", { name: /^cancel$/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);

    await waitFor(() => {
      expect(bookingsApi.cancelBooking).toHaveBeenCalledWith(1);
    });
    expect(screen.getByText("cancelled")).toBeInTheDocument();
  });

  it("redirects regular users away from /admin", async () => {
    vi.mocked(eventsApi.fetchUpcomingEvents).mockResolvedValueOnce([]);
    renderRoute("/admin", "user");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /upcoming events/i })).toBeInTheDocument();
    });
  });

  it("allows admins to create events, add seats, and delete events", async () => {
    const initialEvent: EventItem = {
      id: 5,
      event_code: "ADM-1",
      name: "Admin Gala",
      venue: "Town Hall",
      category: "conference",
      event_datetime: "2027-08-15T14:00:00Z",
      ticket_price: "75.00",
      seats_available: 40,
      created_at: "2026-12-13T10:00:00Z",
      updated_at: "2026-12-13T10:00:00Z",
    };

    vi.mocked(eventsApi.searchEvents).mockResolvedValueOnce([initialEvent]);
    vi.mocked(eventsApi.addEventSeats).mockResolvedValueOnce({
      ...initialEvent,
      seats_available: 65,
    });
    vi.mocked(eventsApi.updateEvent).mockResolvedValueOnce({
      ...initialEvent,
      name: "Admin Gala Updated",
      seats_available: 65,
    });
    vi.mocked(eventsApi.createEvent).mockResolvedValueOnce({
      ...initialEvent,
      id: 6,
      event_code: "ADM-2",
      name: "Winter Expo",
      seats_available: 100,
    });
    vi.mocked(eventsApi.deleteEvent).mockResolvedValueOnce(undefined);

    const user = userEvent.setup();
    renderRoute("/admin", "admin");

    await waitFor(() => {
      expect(screen.getByText("Admin Gala")).toBeInTheDocument();
    });

    // Add seats
    await user.click(screen.getByRole("button", { name: /add seats/i }));
    const seatsDialog = screen.getByRole("dialog");
    await user.click(within(seatsDialog).getByRole("button", { name: /^add seats$/i }));
    await waitFor(() => {
      expect(eventsApi.addEventSeats).toHaveBeenCalledWith(5, 25);
    });
    expect(within(screen.getByRole("table")).getByText("65")).toBeInTheDocument();

    // Edit event
    await user.click(screen.getByRole("button", { name: /^edit$/i }));
    const editDialog = screen.getByRole("dialog");
    const editNameInput = within(editDialog).getByLabelText(/event name/i);
    await user.clear(editNameInput);
    await user.type(editNameInput, "Admin Gala Updated");
    await user.click(within(editDialog).getByRole("button", { name: /save changes/i }));
    await waitFor(() => {
      expect(eventsApi.updateEvent).toHaveBeenCalled();
    });
    expect(screen.getByText("Admin Gala Updated")).toBeInTheDocument();

    // Create event
    await user.click(screen.getByRole("button", { name: /new event/i }));
    const createDialog = screen.getByRole("dialog");
    await user.type(within(createDialog).getByLabelText(/event code/i), "ADM-2");
    await user.type(within(createDialog).getByLabelText(/event name/i), "Winter Expo");
    await user.type(within(createDialog).getByLabelText(/^venue$/i), "Expo Center");
    await user.type(within(createDialog).getByLabelText(/date & time/i), "2027-11-10T18:00");
    await user.click(within(createDialog).getByRole("button", { name: /create event/i }));

    await waitFor(() => {
      expect(eventsApi.createEvent).toHaveBeenCalled();
    });
    expect(screen.getByText("Winter Expo")).toBeInTheDocument();

    // Delete event (two-step inline confirmation)
    const deleteBtns = screen.getAllByRole("button", { name: /^delete$/i });
    await user.click(deleteBtns[0]);
    await user.click(screen.getByRole("button", { name: /confirm delete/i }));
    await waitFor(() => {
      expect(eventsApi.deleteEvent).toHaveBeenCalledWith(5);
    });
    expect(screen.queryByText("Admin Gala Updated")).not.toBeInTheDocument();
  });
});
