from app.core.exceptions import ConflictError, NotFoundError
from app.models.event import Event
from app.repositories.event_repository import EventRepository
from app.schemas.event import EventCreateRequest, EventSearchQuery, EventUpdateRequest


class EventService:
    def __init__(self, event_repo: EventRepository) -> None:
        self.event_repo = event_repo

    def _get_or_404(self, event_id: int) -> Event:
        event = self.event_repo.get_by_id(event_id)
        if event is None:
            raise NotFoundError("Event not found.")
        return event

    def create_event(self, payload: EventCreateRequest) -> Event:
        if self.event_repo.get_by_code(payload.event_code) is not None:
            raise ConflictError(f"Event code '{payload.event_code}' already exists.")

        return self.event_repo.create(
            event_code=payload.event_code,
            name=payload.name,
            venue=payload.venue,
            category=payload.category,
            event_datetime=payload.event_datetime,
            ticket_price=payload.ticket_price,
            seats_available=payload.seats_available,
        )

    def list_upcoming_events(self) -> list[Event]:
        return self.event_repo.list_upcoming()

    def search_events(self, query: EventSearchQuery) -> list[Event]:
        return self.event_repo.search(
            name=query.name,
            venue=query.venue,
            category=query.category,
            start_datetime=query.start_datetime,
            end_datetime=query.end_datetime,
            min_price=query.min_price,
            max_price=query.max_price,
            upcoming_only=query.upcoming_only,
        )

    def update_event(self, event_id: int, payload: EventUpdateRequest) -> Event:
        event = self._get_or_404(event_id)
        existing_with_code = self.event_repo.get_by_code(payload.event_code)
        if existing_with_code is not None and existing_with_code.id != event.id:
            raise ConflictError(f"Event code '{payload.event_code}' already exists.")

        event.event_code = payload.event_code
        event.name = payload.name
        event.venue = payload.venue
        event.category = payload.category
        event.event_datetime = payload.event_datetime
        event.ticket_price = payload.ticket_price
        event.seats_available = payload.seats_available
        return self.event_repo.save(event)

    def delete_event(self, event_id: int) -> None:
        event = self._get_or_404(event_id)
        if self.event_repo.has_bookings(event.id):
            raise ConflictError("Cannot delete an event that already has bookings.")
        self.event_repo.delete(event)

    def add_seats(self, event_id: int, seats: int) -> Event:
        event = self.event_repo.get_by_id_for_update(event_id)
        if event is None:
            raise NotFoundError("Event not found.")
        event.seats_available += seats
        return self.event_repo.save(event)
