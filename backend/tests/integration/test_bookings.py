from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta
from decimal import Decimal

from app.core.security import create_access_token
from app.models import Booking, BookingStatus, Event
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.services.booking_service import BookingService
from tests.conftest import TestSessionLocal


def _auth_headers(user) -> dict[str, str]:
    token = create_access_token(subject=str(user.id), role=user.role.value)
    return {"Authorization": f"Bearer {token}"}


def _seed_event(
    db_session,
    *,
    event_code: str = "BOOK-1",
    days_from_now: int = 7,
    ticket_price: str = "45.00",
    seats_available: int = 10,
) -> Event:
    event = Event(
        event_code=event_code,
        name="Symphony Gala",
        venue="Grand Hall",
        category="concert",
        event_datetime=datetime.now(UTC) + timedelta(days=days_from_now),
        ticket_price=Decimal(ticket_price),
        seats_available=seats_available,
    )
    db_session.add(event)
    db_session.commit()
    db_session.refresh(event)
    return event


def test_book_tickets_decrements_seats_and_snapshots_total_price(
    client, db_session, user_headers, admin_headers
) -> None:
    event = _seed_event(db_session, ticket_price="45.00", seats_available=10)

    assert client.post(f"/api/events/{event.id}/book", json={"tickets": 2}).status_code == 401
    assert (
        client.post(
            "/api/events/99999/book", json={"tickets": 2}, headers=user_headers
        ).status_code
        == 404
    )

    res = client.post(
        f"/api/events/{event.id}/book", json={"tickets": 2}, headers=user_headers
    )
    assert res.status_code == 201
    booking = res.json()
    assert booking["tickets"] == 2
    assert Decimal(booking["total_price"]) == Decimal("90.00")
    assert booking["status"] == "confirmed"
    assert booking["booked_at"] is not None
    assert booking["event"]["id"] == event.id

    db_session.refresh(event)
    assert event.seats_available == 8

    # Updating ticket price later must preserve the historical total_price on existing bookings
    update_res = client.put(
        f"/api/events/{event.id}",
        json={
            "event_code": event.event_code,
            "name": event.name,
            "venue": event.venue,
            "category": event.category,
            "event_datetime": event.event_datetime.isoformat(),
            "ticket_price": "99.00",
            "seats_available": event.seats_available,
        },
        headers=admin_headers,
    )
    assert update_res.status_code == 200

    me_res = client.get("/api/bookings/me", headers=user_headers)
    assert me_res.status_code == 200
    assert Decimal(me_res.json()[0]["total_price"]) == Decimal("90.00")


def test_book_tickets_rejects_invalid_counts_excess_seats_and_past_events(
    client, db_session, user_headers
) -> None:
    upcoming = _seed_event(db_session, event_code="UP-1", seats_available=5)
    past = _seed_event(db_session, event_code="PAST-1", days_from_now=-1, seats_available=5)

    for bad_count in (0, -1, 1.5, "2", True):
        res = client.post(
            f"/api/events/{upcoming.id}/book",
            json={"tickets": bad_count},
            headers=user_headers,
        )
        assert res.status_code == 422

    too_many = client.post(
        f"/api/events/{upcoming.id}/book",
        json={"tickets": 6},
        headers=user_headers,
    )
    assert too_many.status_code == 409
    assert "seat" in too_many.json()["detail"].lower()

    past_res = client.post(
        f"/api/events/{past.id}/book",
        json={"tickets": 1},
        headers=user_headers,
    )
    assert past_res.status_code == 400
    detail = past_res.json()["detail"].lower()
    assert "past" in detail or "started" in detail

    db_session.refresh(upcoming)
    db_session.refresh(past)
    assert upcoming.seats_available == 5
    assert past.seats_available == 5


def test_concurrent_bookings_cannot_oversell_available_seats(
    db_session, make_user
) -> None:
    user1 = make_user(email="race1@example.com")
    user2 = make_user(email="race2@example.com")
    event = _seed_event(db_session, event_code="RACE-1", seats_available=5)

    def attempt_book(user_id: int) -> str:
        with TestSessionLocal() as session:
            service = BookingService(BookingRepository(session), EventRepository(session))
            try:
                service.book_tickets(user_id=user_id, event_id=event.id, tickets=3)
                return "ok"
            except Exception as exc:  # noqa: BLE001
                return type(exc).__name__

    with ThreadPoolExecutor(max_workers=2) as pool:
        outcomes = list(pool.map(attempt_book, [user1.id, user2.id]))

    assert sorted(outcomes) == ["ConflictError", "ok"]
    db_session.refresh(event)
    assert event.seats_available == 2


def test_my_bookings_returns_only_authenticated_users_bookings(
    client, db_session, make_user
) -> None:
    assert client.get("/api/bookings/me").status_code == 401

    alice = make_user(email="alice@example.com")
    bob = make_user(email="bob@example.com")
    alice_headers = _auth_headers(alice)
    bob_headers = _auth_headers(bob)
    event = _seed_event(db_session, event_code="ME-1", seats_available=10)

    client.post(f"/api/events/{event.id}/book", json={"tickets": 2}, headers=alice_headers)
    client.post(f"/api/events/{event.id}/book", json={"tickets": 3}, headers=bob_headers)

    alice_bookings = client.get("/api/bookings/me", headers=alice_headers)
    assert alice_bookings.status_code == 200
    items = alice_bookings.json()
    assert len(items) == 1
    assert items[0]["tickets"] == 2
    assert items[0]["event"]["event_code"] == "ME-1"


def test_cancel_booking_enforces_ownership_timing_and_idempotency(
    client, db_session, make_user
) -> None:
    owner = make_user(email="owner@example.com")
    other = make_user(email="other@example.com")
    owner_headers = _auth_headers(owner)
    other_headers = _auth_headers(other)

    upcoming = _seed_event(db_session, event_code="CAN-1", seats_available=10)
    book_res = client.post(
        f"/api/events/{upcoming.id}/book", json={"tickets": 4}, headers=owner_headers
    )
    booking_id = book_res.json()["id"]

    assert client.post(f"/api/bookings/{booking_id}/cancel").status_code == 401
    assert (
        client.post("/api/bookings/99999/cancel", headers=owner_headers).status_code == 404
    )
    assert (
        client.post(f"/api/bookings/{booking_id}/cancel", headers=other_headers).status_code
        == 403
    )

    cancel_ok = client.post(f"/api/bookings/{booking_id}/cancel", headers=owner_headers)
    assert cancel_ok.status_code == 200
    assert cancel_ok.json()["status"] == "cancelled"
    assert cancel_ok.json()["cancelled_at"] is not None

    db_session.refresh(upcoming)
    assert upcoming.seats_available == 10

    cancel_twice = client.post(f"/api/bookings/{booking_id}/cancel", headers=owner_headers)
    assert cancel_twice.status_code == 409
    db_session.refresh(upcoming)
    assert upcoming.seats_available == 10

    # Cannot cancel after event has already started
    started_event = _seed_event(
        db_session, event_code="STARTED-1", days_from_now=-1, seats_available=5
    )
    past_booking = Booking(
        user_id=owner.id,
        event_id=started_event.id,
        tickets=2,
        total_price=Decimal("90.00"),
        status=BookingStatus.CONFIRMED,
    )
    db_session.add(past_booking)
    db_session.commit()
    db_session.refresh(past_booking)

    late_cancel = client.post(
        f"/api/bookings/{past_booking.id}/cancel", headers=owner_headers
    )
    assert late_cancel.status_code == 400
    db_session.refresh(started_event)
    assert started_event.seats_available == 5
