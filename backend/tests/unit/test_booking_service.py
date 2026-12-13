import pytest

from app.core.exceptions import ValidationError
from app.services.booking_service import BookingService


class _UnusedRepo:
    db = None


def test_booking_service_rejects_non_positive_ticket_count() -> None:
    service = BookingService(_UnusedRepo(), _UnusedRepo())  # type: ignore[arg-type]

    with pytest.raises(ValidationError):
        service.book_tickets(user_id=1, event_id=1, tickets=0)
