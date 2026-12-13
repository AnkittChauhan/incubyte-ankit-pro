from datetime import UTC, datetime, timedelta
from decimal import Decimal

from app.models import Booking, Event


def _create_event_row(
    db_session,
    *,
    event_code: str = "EVT-100",
    name: str = "Indie Rock Fest",
    venue: str = "Main Stadium",
    category: str = "concert",
    days_from_now: int = 10,
    ticket_price: str = "50.00",
    seats_available: int = 100,
) -> Event:
    event = Event(
        event_code=event_code,
        name=name,
        venue=venue,
        category=category,
        event_datetime=datetime.now(UTC) + timedelta(days=days_from_now),
        ticket_price=Decimal(ticket_price),
        seats_available=seats_available,
    )
    db_session.add(event)
    db_session.commit()
    db_session.refresh(event)
    return event


def test_create_event_requires_admin_and_validates_unique_code(
    client, user_headers, admin_headers
) -> None:
    payload = {
        "event_code": "CONF-2026",
        "name": "PyCon Summit",
        "venue": "Tech Center",
        "category": "conference",
        "event_datetime": (datetime.now(UTC) + timedelta(days=14)).isoformat(),
        "ticket_price": "199.50",
        "seats_available": 250,
    }

    assert client.post("/api/events", json=payload).status_code == 401
    assert client.post("/api/events", json=payload, headers=user_headers).status_code == 403

    created = client.post("/api/events", json=payload, headers=admin_headers)
    assert created.status_code == 201
    body = created.json()
    assert body["event_code"] == "CONF-2026"
    assert body["name"] == "PyCon Summit"
    assert body["venue"] == "Tech Center"
    assert body["category"] == "conference"
    assert Decimal(body["ticket_price"]) == Decimal("199.50")
    assert body["seats_available"] == 250
    assert isinstance(body["id"], int)

    duplicate = client.post(
        "/api/events",
        json={**payload, "event_code": "conf-2026"},
        headers=admin_headers,
    )
    assert duplicate.status_code == 409
    assert "event code" in duplicate.json()["detail"].lower()


def test_create_event_rejects_invalid_numbers_and_blank_fields(client, admin_headers) -> None:
    future = (datetime.now(UTC) + timedelta(days=5)).isoformat()
    invalid_payloads = [
        {
            "event_code": " ",
            "name": "Bad",
            "venue": "Hall",
            "category": "sports",
            "event_datetime": future,
            "ticket_price": "10.00",
            "seats_available": 10,
        },
        {
            "event_code": "BAD-PRICE",
            "name": "Bad",
            "venue": "Hall",
            "category": "sports",
            "event_datetime": future,
            "ticket_price": "-1.00",
            "seats_available": 10,
        },
        {
            "event_code": "BAD-SEATS",
            "name": "Bad",
            "venue": "Hall",
            "category": "sports",
            "event_datetime": future,
            "ticket_price": "10.00",
            "seats_available": -5,
        },
    ]

    for bad in invalid_payloads:
        res = client.post("/api/events", json=bad, headers=admin_headers)
        assert res.status_code == 422


def test_list_upcoming_events_excludes_past_and_sorts_chronologically(
    client, db_session, user_headers
) -> None:
    assert client.get("/api/events").status_code == 401

    _create_event_row(db_session, event_code="PAST-1", name="Past Show", days_from_now=-2)
    _create_event_row(db_session, event_code="FUT-20", name="Later Show", days_from_now=20)
    _create_event_row(db_session, event_code="FUT-2", name="Soon Show", days_from_now=2)

    response = client.get("/api/events", headers=user_headers)
    assert response.status_code == 200
    events = response.json()
    assert [e["event_code"] for e in events] == ["FUT-2", "FUT-20"]


def test_search_events_filters_by_all_supported_criteria(
    client, db_session, user_headers
) -> None:
    assert client.get("/api/events/search").status_code == 401

    now = datetime.now(UTC)
    _create_event_row(
        db_session,
        event_code="C-ROCK",
        name="Summer Rock Gala",
        venue="Madison Arena",
        category="concert",
        days_from_now=5,
        ticket_price="75.00",
    )
    _create_event_row(
        db_session,
        event_code="S-FINALS",
        name="Championship Finals",
        venue="National Stadium",
        category="sports",
        days_from_now=15,
        ticket_price="150.00",
    )
    _create_event_row(
        db_session,
        event_code="T-DRAMA",
        name="Shakespeare Night",
        venue="Royal Theatre",
        category="theatre",
        days_from_now=25,
        ticket_price="40.00",
    )

    by_name = client.get("/api/events/search?name=rock", headers=user_headers)
    assert by_name.status_code == 200
    assert [e["event_code"] for e in by_name.json()] == ["C-ROCK"]

    by_venue = client.get("/api/events/search?venue=royal", headers=user_headers)
    assert by_venue.status_code == 200
    assert [e["event_code"] for e in by_venue.json()] == ["T-DRAMA"]

    by_category = client.get("/api/events/search?category=SPORTS", headers=user_headers)
    assert by_category.status_code == 200
    assert [e["event_code"] for e in by_category.json()] == ["S-FINALS"]

    by_price = client.get(
        "/api/events/search?min_price=50&max_price=100", headers=user_headers
    )
    assert by_price.status_code == 200
    assert [e["event_code"] for e in by_price.json()] == ["C-ROCK"]

    start = (now + timedelta(days=10)).date().isoformat()
    end = (now + timedelta(days=20)).date().isoformat()
    by_dates = client.get(
        f"/api/events/search?start_date={start}&end_date={end}", headers=user_headers
    )
    assert by_dates.status_code == 200
    assert [e["event_code"] for e in by_dates.json()] == ["S-FINALS"]

    bad_price_range = client.get(
        "/api/events/search?min_price=100&max_price=50", headers=user_headers
    )
    assert bad_price_range.status_code == 422

    bad_date_range = client.get(
        f"/api/events/search?start_date={end}&end_date={start}", headers=user_headers
    )
    assert bad_date_range.status_code == 422

    _create_event_row(
        db_session,
        event_code="C-OLD",
        name="Old Rock Night",
        category="concert",
        days_from_now=-3,
        ticket_price="60.00",
    )
    combined = client.get(
        "/api/events/search?name=rock&category=concert&max_price=80&upcoming_only=true",
        headers=user_headers,
    )
    assert combined.status_code == 200
    assert [e["event_code"] for e in combined.json()] == ["C-ROCK"]


def test_update_event_requires_admin_and_checks_code_uniqueness(
    client, db_session, user_headers, admin_headers
) -> None:
    evt1 = _create_event_row(db_session, event_code="EVT-1", name="First Event")
    _create_event_row(db_session, event_code="EVT-2", name="Second Event")

    update_payload = {
        "event_code": "EVT-1",
        "name": "First Event Updated",
        "venue": "New Arena",
        "category": "conference",
        "event_datetime": (datetime.now(UTC) + timedelta(days=30)).isoformat(),
        "ticket_price": "89.00",
        "seats_available": 120,
    }

    assert client.put(f"/api/events/{evt1.id}", json=update_payload).status_code == 401
    assert (
        client.put(
            f"/api/events/{evt1.id}", json=update_payload, headers=user_headers
        ).status_code
        == 403
    )
    assert (
        client.put(
            "/api/events/99999", json=update_payload, headers=admin_headers
        ).status_code
        == 404
    )

    ok = client.put(f"/api/events/{evt1.id}", json=update_payload, headers=admin_headers)
    assert ok.status_code == 200
    assert ok.json()["name"] == "First Event Updated"
    assert ok.json()["seats_available"] == 120

    conflict = client.put(
        f"/api/events/{evt1.id}",
        json={**update_payload, "event_code": "evt-2"},
        headers=admin_headers,
    )
    assert conflict.status_code == 409


def test_delete_event_requires_admin_and_blocks_if_bookings_exist(
    client, db_session, make_user, user_headers, admin_headers
) -> None:
    deletable = _create_event_row(db_session, event_code="DEL-1")
    booked_event = _create_event_row(db_session, event_code="KEEP-1")
    buyer = make_user(email="buyer@example.com")
    db_session.add(
        Booking(
            user_id=buyer.id,
            event_id=booked_event.id,
            tickets=1,
            total_price=booked_event.ticket_price,
        )
    )
    db_session.commit()

    assert client.delete(f"/api/events/{deletable.id}").status_code == 401
    assert (
        client.delete(f"/api/events/{deletable.id}", headers=user_headers).status_code == 403
    )
    assert client.delete("/api/events/99999", headers=admin_headers).status_code == 404

    deletable_id = deletable.id
    ok = client.delete(f"/api/events/{deletable_id}", headers=admin_headers)
    assert ok.status_code == 204
    db_session.expire_all()
    assert db_session.get(Event, deletable_id) is None

    blocked = client.delete(f"/api/events/{booked_event.id}", headers=admin_headers)
    assert blocked.status_code == 409


def test_add_seats_requires_admin_and_strict_positive_integer(
    client, db_session, user_headers, admin_headers
) -> None:
    evt = _create_event_row(db_session, event_code="SEAT-1", seats_available=10)

    assert client.post(f"/api/events/{evt.id}/add-seats", json={"seats": 50}).status_code == 401
    assert (
        client.post(
            f"/api/events/{evt.id}/add-seats", json={"seats": 50}, headers=user_headers
        ).status_code
        == 403
    )
    assert (
        client.post(
            "/api/events/99999/add-seats", json={"seats": 50}, headers=admin_headers
        ).status_code
        == 404
    )

    for bad_seats in (0, -10, 2.5, "50", True):
        bad = client.post(
            f"/api/events/{evt.id}/add-seats",
            json={"seats": bad_seats},
            headers=admin_headers,
        )
        assert bad.status_code == 422

    db_session.refresh(evt)
    assert evt.seats_available == 10

    ok = client.post(
        f"/api/events/{evt.id}/add-seats",
        json={"seats": 50},
        headers=admin_headers,
    )
    assert ok.status_code == 200
    assert ok.json()["seats_available"] == 60
