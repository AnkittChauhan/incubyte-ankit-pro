import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { AppRoutes } from "../App";
import { AuthProvider } from "../context/AuthContext";
import * as authApi from "../api/auth";

vi.mock("../api/auth", () => ({
  loginUser: vi.fn(),
  registerUser: vi.fn(),
  fetchCurrentUser: vi.fn(),
}));

function renderApp(initialPath = "/login") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("Authentication flows", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("logs in a user and redirects to the events page", async () => {
    vi.mocked(authApi.loginUser).mockResolvedValueOnce({
      access_token: "jwt-token-123",
      token_type: "bearer",
      user: {
        id: 1,
        name: "Ankit",
        email: "ankit@example.com",
        role: "user",
        created_at: "2026-12-13T10:00:00Z",
      },
    });

    const user = userEvent.setup();
    renderApp("/login");

    await user.type(screen.getByLabelText(/email address/i), "ankit@example.com");
    await user.type(screen.getByLabelText(/password/i), "Password123!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /upcoming events/i })).toBeInTheDocument();
    });
    expect(localStorage.getItem("ticketdesk_token")).toBe("jwt-token-123");
    expect(screen.queryByRole("link", { name: /admin/i })).not.toBeInTheDocument();
  });

  it("registers a new user and logs them in automatically", async () => {
    const newUser = {
      id: 2,
      name: "Priya",
      email: "priya@example.com",
      role: "user" as const,
      created_at: "2026-12-13T10:00:00Z",
    };
    vi.mocked(authApi.registerUser).mockResolvedValueOnce(newUser);
    vi.mocked(authApi.loginUser).mockResolvedValueOnce({
      access_token: "new-jwt",
      token_type: "bearer",
      user: newUser,
    });

    const user = userEvent.setup();
    renderApp("/register");

    await user.type(screen.getByLabelText(/full name/i), "Priya");
    await user.type(screen.getByLabelText(/email address/i), "priya@example.com");
    await user.type(screen.getByLabelText(/password/i), "StrongPass123!");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(authApi.registerUser).toHaveBeenCalledWith({
        name: "Priya",
        email: "priya@example.com",
        password: "StrongPass123!",
      });
    });
    expect(screen.getByRole("heading", { name: /upcoming events/i })).toBeInTheDocument();
  });

  it("blocks unauthenticated visitors from protected routes", () => {
    renderApp("/bookings");
    expect(screen.getByRole("heading", { name: /sign in/i })).toBeInTheDocument();
  });
});
