from datetime import UTC, datetime

from app.core.exceptions import ConflictError, ForbiddenError, NotFoundError, ValidationError
from app.models.booking import Booking, BookingStatus
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository


class BookingService:
    def __init__(self, booking_repo: BookingRepository, event_repo: EventRepository) -> None:
        self.booking_repo = booking_repo
        self.event_repo = event_repo

    def book_tickets(self, *, user_id: int, event_id: int, tickets: int) -> Booking:
        if tickets < 1:
            raise ValidationError("Ticket count must be at least 1.")

        db = self.booking_repo.db
        event = self.event_repo.get_by_id_for_update(event_id)
        if event is None:
            raise NotFoundError("Event not found.")

        if event.event_datetime <= datetime.now(UTC):
            raise ValidationError("Cannot book tickets for a past event.")

        if tickets > event.seats_available:
            raise ConflictError(
                f"Not enough seats available (requested {tickets}, left {event.seats_available})."
            )

        event.seats_available -= tickets
        booking = self.booking_repo.add(
            user_id=user_id,
            event_id=event.id,
            tickets=tickets,
            total_price=event.ticket_price * tickets,
        )
        db.commit()
        db.refresh(booking)
        _ = booking.event
        return booking

    def list_user_bookings(self, user_id: int) -> list[Booking]:
        return self.booking_repo.list_by_user(user_id)

    def cancel_booking(self, *, user_id: int, booking_id: int) -> Booking:
        db = self.booking_repo.db
        booking = self.booking_repo.get_by_id_for_update(booking_id)
        if booking is None:
            raise NotFoundError("Booking not found.")

        if booking.user_id != user_id:
            raise ForbiddenError("Only the user who made a booking can cancel it.")

        if booking.status == BookingStatus.CANCELLED:
            raise ConflictError("Booking has already been cancelled.")

        event = self.event_repo.get_by_id_for_update(booking.event_id)
        if event is None:
            raise NotFoundError("Associated event not found.")

        if event.event_datetime <= datetime.now(UTC):
            raise ValidationError("Cannot cancel a booking after the event has started.")

        booking.status = BookingStatus.CANCELLED
        booking.cancelled_at = datetime.now(UTC)
        event.seats_available += booking.tickets

        db.commit()
        db.refresh(booking)
        _ = booking.event
        return booking
