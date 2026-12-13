from datetime import UTC, datetime, timedelta
from decimal import Decimal

import pytest
from sqlalchemy.exc import IntegrityError

from app.models import Booking, Event, User


def test_event_code_must_be_unique_in_database(db_session) -> None:
    future_dt = datetime.now(UTC) + timedelta(days=5)
    event1 = Event(
        event_code="EVT-001",
        name="Rock Night",
        venue="City Arena",
        category="concert",
        event_datetime=future_dt,
        ticket_price=Decimal("49.99"),
        seats_available=100,
    )
    event2 = Event(
        event_code="EVT-001",
        name="Jazz Night",
        venue="Blue Note",
        category="concert",
        event_datetime=future_dt,
        ticket_price=Decimal("29.99"),
        seats_available=50,
    )
    db_session.add(event1)
    db_session.commit()

    db_session.add(event2)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


def test_event_rejects_negative_seats_and_price_in_database(db_session) -> None:
    future_dt = datetime.now(UTC) + timedelta(days=5)
    bad_seats = Event(
        event_code="EVT-NEG-SEATS",
        name="Bad Seats",
        venue="Arena",
        category="sports",
        event_datetime=future_dt,
        ticket_price=Decimal("10.00"),
        seats_available=-1,
    )
    db_session.add(bad_seats)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    bad_price = Event(
        event_code="EVT-NEG-PRICE",
        name="Bad Price",
        venue="Arena",
        category="sports",
        event_datetime=future_dt,
        ticket_price=Decimal("-5.00"),
        seats_available=10,
    )
    db_session.add(bad_price)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


def test_booking_requires_at_least_one_ticket_in_database(db_session) -> None:
    user = User(name="Alice", email="alice@example.com", hashed_password="hashed_value")
    event = Event(
        event_code="EVT-BOOK-1",
        name="Tech Conf",
        venue="Convention Hall",
        category="conference",
        event_datetime=datetime.now(UTC) + timedelta(days=3),
        ticket_price=Decimal("100.00"),
        seats_available=50,
    )
    db_session.add_all([user, event])
    db_session.commit()

    bad_booking = Booking(
        user_id=user.id,
        event_id=event.id,
        tickets=0,
        total_price=Decimal("0.00"),
    )
    db_session.add(bad_booking)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()
