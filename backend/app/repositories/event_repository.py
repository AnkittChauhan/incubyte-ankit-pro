from datetime import UTC, datetime
from decimal import Decimal

from sqlalchemy import exists, func, select
from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.event import Event


class EventRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, event_id: int) -> Event | None:
        return self.db.get(Event, event_id)

    def get_by_id_for_update(self, event_id: int) -> Event | None:
        return self.db.scalar(select(Event).where(Event.id == event_id).with_for_update())

    def get_by_code(self, event_code: str) -> Event | None:
        normalized = event_code.strip().lower()
        return self.db.scalar(select(Event).where(func.lower(Event.event_code) == normalized))

    def create(
        self,
        *,
        event_code: str,
        name: str,
        venue: str,
        category: str,
        event_datetime: datetime,
        ticket_price: Decimal,
        seats_available: int,
    ) -> Event:
        event = Event(
            event_code=event_code,
            name=name,
            venue=venue,
            category=category,
            event_datetime=event_datetime,
            ticket_price=ticket_price,
            seats_available=seats_available,
        )
        self.db.add(event)
        self.db.commit()
        self.db.refresh(event)
        return event

    def list_upcoming(self, *, now: datetime | None = None) -> list[Event]:
        cutoff = now or datetime.now(UTC)
        stmt = (
            select(Event)
            .where(Event.event_datetime > cutoff)
            .order_by(Event.event_datetime.asc(), Event.id.asc())
        )
        return list(self.db.scalars(stmt).all())

    def search(
        self,
        *,
        name: str | None = None,
        venue: str | None = None,
        category: str | None = None,
        start_datetime: datetime | None = None,
        end_datetime: datetime | None = None,
        min_price: Decimal | None = None,
        max_price: Decimal | None = None,
        upcoming_only: bool = False,
        now: datetime | None = None,
    ) -> list[Event]:
        stmt = select(Event)

        if upcoming_only:
            stmt = stmt.where(Event.event_datetime > (now or datetime.now(UTC)))
        if name:
            stmt = stmt.where(Event.name.ilike(f"%{name.strip()}%"))
        if venue:
            stmt = stmt.where(Event.venue.ilike(f"%{venue.strip()}%"))
        if category:
            stmt = stmt.where(func.lower(Event.category) == category.strip().lower())
        if start_datetime is not None:
            stmt = stmt.where(Event.event_datetime >= start_datetime)
        if end_datetime is not None:
            stmt = stmt.where(Event.event_datetime <= end_datetime)
        if min_price is not None:
            stmt = stmt.where(Event.ticket_price >= min_price)
        if max_price is not None:
            stmt = stmt.where(Event.ticket_price <= max_price)

        stmt = stmt.order_by(Event.event_datetime.asc(), Event.id.asc())
        return list(self.db.scalars(stmt).all())

    def save(self, event: Event) -> Event:
        self.db.add(event)
        self.db.commit()
        self.db.refresh(event)
        return event

    def has_bookings(self, event_id: int) -> bool:
        return bool(self.db.scalar(select(exists().where(Booking.event_id == event_id))))

    def delete(self, event: Event) -> None:
        self.db.delete(event)
        self.db.commit()
