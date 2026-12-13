# Event Ticket Booking System (TicketDesk)

A full-stack Event Ticket Booking System built with **FastAPI**, **PostgreSQL**, **React**, **TypeScript**, and **Tailwind CSS**.

## Overview

TicketDesk lets users browse upcoming events, filter by multiple criteria, book tickets with concurrency-safe seat locking, and manage cancellations before an event starts. Admin users have dedicated controls to create, update, delete events, and top up seat capacity.

### Key Features

- **JWT Authentication & Role-Based Access:** Public registration (`user` role), login with Bearer JWT tokens, and protected Admin-only management routes.
- **Event Management (Admin):** Create, update, and delete events (`DELETE` blocked with `409 Conflict` if bookings already exist to preserve booking records), plus atomic seat additions (`POST /api/events/:id/add-seats`).
- **Event Discovery & Search:** Chronological listing of upcoming events and multi-criteria filtering by name, venue, category, date range, and price range.
- **Transactional Booking & Cancellation:**
  - Enforces whole-number ticket counts (`>= 1` and `<= seats_available`), rejects past events, and snapshots `total_price` at booking time.
  - Uses PostgreSQL row-level locking (`SELECT ... FOR UPDATE`) to prevent overselling under concurrent bookings.
  - Allows only the booking owner to cancel before the event starts, restores seats, and rejects duplicate cancellations.
- **Responsive SPA Frontend:** Built with React, TypeScript, Tailwind CSS, and React Router, disabling unavailable actions (sold-out/started events and non-cancellable bookings).

---

## Tech Stack

- **Backend:** Python 3.13, FastAPI, SQLAlchemy 2.x, Alembic, PostgreSQL 16, `psycopg`, `pwdlib[argon2]`, `pyjwt`
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **Testing:** `pytest` + `httpx` + `pytest-cov` (against PostgreSQL), Vitest + React Testing Library

---

## Project Structure

```text
├── backend/
│   ├── alembic/                # Database migrations
│   ├── app/
│   │   ├── api/                # FastAPI routers and auth dependencies
│   │   ├── core/               # Config, DB session, security, exceptions
│   │   ├── models/             # SQLAlchemy ORM models (User, Event, Booking)
│   │   ├── repositories/       # PostgreSQL query & locking layer
│   │   ├── schemas/            # Pydantic request/response schemas
│   │   └── services/           # Business rules & transaction boundaries
│   ├── scripts/                # Admin bootstrap script
│   └── tests/                  # Unit & PostgreSQL integration tests
├── frontend/
│   └── src/
│       ├── api/                # Typed fetch wrapper & API modules
│       ├── components/         # Navbar, filters, event cards, modals
│       ├── context/            # Auth session provider & route guards
│       ├── pages/              # Login, Register, Events, My Bookings, Admin
│       └── tests/              # Vitest + Testing Library specs
├── docs/
│   ├── screenshots/            # Application screenshots
│   └── test-report.md          # Test suite results & coverage summary
├── prompts/                    # AI session logs (see assessment policy)
└── docker-compose.yml          # PostgreSQL 16 service
```

---

## Local Setup & Running

### Prerequisites

- **Docker & Docker Compose** (for PostgreSQL 16)
- **Python 3.11+** with [`uv`](https://docs.astral.sh/uv/)
- **Node.js 20+** and `npm`

### 1. Start PostgreSQL

Start the PostgreSQL 16 container (exposes port `5433` locally and initializes both `event_booking` and `event_booking_test` databases):

```bash
docker-compose up -d postgres
```

### 2. Set Up & Run the Backend

```bash
cd backend
cp .env.example .env
uv sync
uv run alembic upgrade head
uv run python -m scripts.seed_admin
uv run uvicorn app.main:app --reload --port 8000
```

- API runs at `http://localhost:8000`
- Interactive OpenAPI docs at `http://localhost:8000/docs`
- Default seeded Admin credentials (from `.env.example`): `admin@example.com` / `ChangeMe123!`

### 3. Set Up & Run the Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- Frontend runs at `http://localhost:5173`

---

## Running Tests

### Backend Tests (against PostgreSQL `event_booking_test`)

```bash
cd backend
uv run ruff check .
uv run pytest --cov=app --cov-report=term-missing
```

### Frontend Tests & Build

```bash
cd frontend
npm test
npm run lint
npm run build
```

See [docs/test-report.md](docs/test-report.md) for the full captured test report (**27 backend tests passing at 99% coverage**, **8 frontend tests passing**).

---

## API Summary

| Method & Endpoint | Access | Description |
| :--- | :--- | :--- |
| `POST /api/auth/register` | Public | Register a standard user account |
| `POST /api/auth/login` | Public | Authenticate and receive Bearer JWT |
| `GET /api/auth/me` | Protected | Get the authenticated user's profile |
| `GET /api/events` | Protected | List upcoming events sorted by date |
| `GET /api/events/search` | Protected | Filter by `name`, `venue`, `category`, dates, price |
| `POST /api/events` | Admin | Create an event (`event_code` must be unique) |
| `PUT /api/events/:id` | Admin | Update event details |
| `DELETE /api/events/:id` | Admin | Delete an event without bookings |
| `POST /api/events/:id/add-seats` | Admin | Add available seats to an event |
| `POST /api/events/:id/book` | Protected | Book tickets (`{ "tickets": 2 }`) |
| `GET /api/bookings/me` | Protected | List logged-in user's bookings |
| `POST /api/bookings/:id/cancel` | Owner | Cancel booking before event start & restore seats |

---

## Screenshots

### Upcoming Events Dashboard & Search Filters
![Upcoming Events Dashboard](docs/screenshots/02-events-dashboard.png)

### Ticket Booking Modal
![Ticket Booking Modal](docs/screenshots/03-booking-modal.png)

### My Bookings & Cancellation
![My Bookings Page](docs/screenshots/04-my-bookings.png)

### Admin Event Management
![Admin Manage Events](docs/screenshots/01-admin-events.png)

---

## My AI Usage

- **Tools Used:** Gemini (via Antigravity)
- **How I Used It:**
  - **Planning & Architecture:** Structured the FastAPI layered layout (`routers → services → repositories → models`), PostgreSQL schema constraints, and TDD slice order before writing code.
  - **Boilerplate & Scaffolding:** Generated initial Pydantic schemas, SQLAlchemy models, Alembic setup, and React + Tailwind modal/form components so I could focus on domain rules and edge cases.
  - **Test Coverage & Edge Cases:** Drafted unit and integration test cases for concurrency locking (`SELECT ... FOR UPDATE`), strict integer validation, price-snapshot preservation, and frontend UI guards (`Sold Out`, `Started`, cancellation eligibility).
  - **Debugging:** Diagnosed local port conflicts (`5432` → `5433`), SQLAlchemy identity-map caching in delete tests (`expire_all()`), and React Testing Library modal scoping.
- **Reflection:** Using AI for repetitive setup and edge-case test scaffolding sped up iteration across both stacks while keeping the Red → Green → Refactor cycle disciplined. Reviewing generated code carefully and verifying every invariant against a real PostgreSQL test database was essential to catching subtle issues like concurrency races and stale ORM session caches.
