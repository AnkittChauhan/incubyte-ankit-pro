# Test Report

## Summary

| Suite | Command | Result | Coverage |
| :--- | :--- | :--- | :--- |
| **Backend (FastAPI + PostgreSQL)** | `cd backend && uv run pytest --cov=app --cov-report=term-missing` | **27 passed** (0 failed) | **99%** (603 statements, 7 missed) |
| **Backend Lint** | `cd backend && uv run ruff check .` | **All checks passed** | — |
| **Frontend (React + Vitest)** | `cd frontend && npm test -- --reporter=verbose` | **9 passed** across 3 files (0 failed) | — |
| **Frontend Typecheck & Build** | `cd frontend && npm run build` | **Passed** | — |

---

## Backend Test Output

```text
27 passed in 2.23s

Name                                     Stmts   Miss  Cover   Missing
----------------------------------------------------------------------
app/api/deps.py                             29      0   100%
app/api/routers/auth.py                     19      0   100%
app/api/routers/bookings.py                 21      0   100%
app/api/routers/events.py                   32      0   100%
app/core/config.py                          19      0   100%
app/core/database.py                        13      4    69%   20-24
app/core/exceptions.py                      22      0   100%
app/core/security.py                        26      1    96%   60
app/main.py                                 23      0   100%
app/models/booking.py                       24      0   100%
app/models/event.py                         20      0   100%
app/models/user.py                          19      0   100%
app/repositories/booking_repository.py      17      0   100%
app/repositories/event_repository.py        56      0   100%
app/repositories/user_repository.py         17      0   100%
app/schemas/auth.py                         34      0   100%
app/schemas/booking.py                      26      0   100%
app/schemas/common.py                        5      0   100%
app/schemas/event.py                        66      1    98%   14
app/services/auth_service.py                18      0   100%
app/services/booking_service.py             49      1    98%   60
app/services/event_service.py               44      0   100%
----------------------------------------------------------------------
TOTAL                                      603      7    99%
```

### Key Behaviors Verified
- **Authentication & Authorization:** Password hashing (Argon2), JWT issuance/expiry/tamper rejection, normalized email uniqueness, prevention of role self-escalation, `401`/`403` route guards, idempotent Admin seeding.
- **Database Constraints (PostgreSQL):** Unique `event_code`, non-negative `ticket_price` and `seats_available`, `tickets >= 1` check constraints.
- **Events API:** Admin CRUD (`POST`, `PUT`, `DELETE`), chronological upcoming events filter (`GET /api/events`), multi-criteria search (`name`, `venue`, `category`, date range, price range), strict positive-integer `add-seats`, blocking deletion when bookings exist.
- **Bookings & Concurrency:** Atomic seat deduction (`SELECT ... FOR UPDATE`), concurrent booking race protection, historical `total_price` snapshot at booking time, rejection of past events / invalid counts / excess seats, ownership & timing checks on `cancel`, double-cancel prevention.

---

## Frontend Test Output

```text
✓ src/tests/auth.test.tsx (3 tests)
  ✓ logs in a user and redirects to the events page
  ✓ registers a new user and logs them in automatically
  ✓ blocks unauthenticated visitors from protected routes

✓ src/tests/events.test.tsx (3 tests)
  ✓ renders upcoming events and disables Book button for sold out or started events
  ✓ submits search filters and books tickets with live seat updates
  ✓ triggers category search when clicking a quick category chip

✓ src/tests/bookings_and_admin.test.tsx (3 tests)
  ✓ shows Cancel button only for upcoming confirmed bookings and updates status on cancel
  ✓ redirects regular users away from /admin
  ✓ allows admins to create events, add seats, and delete events

Test Files  3 passed (3)
Tests       9 passed (9)
```
