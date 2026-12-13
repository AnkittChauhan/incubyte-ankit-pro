from typing import Annotated

from fastapi import APIRouter, Query, status

from app.api.deps import AdminUser, CurrentUser, DbSession
from app.repositories.event_repository import EventRepository
from app.schemas.event import (
    AddSeatsRequest,
    EventCreateRequest,
    EventResponse,
    EventSearchQuery,
    EventUpdateRequest,
)
from app.services.event_service import EventService

router = APIRouter(prefix="/api/events", tags=["events"])


def _event_service(db: DbSession) -> EventService:
    return EventService(EventRepository(db))


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreateRequest,
    _admin: AdminUser,
    db: DbSession,
) -> EventResponse:
    event = _event_service(db).create_event(payload)
    return EventResponse.model_validate(event)


@router.get("", response_model=list[EventResponse])
def list_upcoming_events(_user: CurrentUser, db: DbSession) -> list[EventResponse]:
    events = _event_service(db).list_upcoming_events()
    return [EventResponse.model_validate(event) for event in events]


@router.get("/search", response_model=list[EventResponse])
def search_events(
    _user: CurrentUser,
    db: DbSession,
    query: Annotated[EventSearchQuery, Query()],
) -> list[EventResponse]:
    events = _event_service(db).search_events(query)
    return [EventResponse.model_validate(event) for event in events]


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    payload: EventUpdateRequest,
    _admin: AdminUser,
    db: DbSession,
) -> EventResponse:
    event = _event_service(db).update_event(event_id, payload)
    return EventResponse.model_validate(event)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(event_id: int, _admin: AdminUser, db: DbSession) -> None:
    _event_service(db).delete_event(event_id)


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    _admin: AdminUser,
    db: DbSession,
) -> EventResponse:
    event = _event_service(db).add_seats(event_id, payload.seats)
    return EventResponse.model_validate(event)
