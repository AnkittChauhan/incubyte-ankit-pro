from fastapi import APIRouter, status

from app.api.deps import CurrentUser, DbSession
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.schemas.booking import BookingResponse, BookTicketsRequest
from app.services.booking_service import BookingService

router = APIRouter(prefix="/api", tags=["bookings"])


def _booking_service(db: DbSession) -> BookingService:
    return BookingService(BookingRepository(db), EventRepository(db))


@router.post(
    "/events/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def book_tickets(
    event_id: int,
    payload: BookTicketsRequest,
    current_user: CurrentUser,
    db: DbSession,
) -> BookingResponse:
    booking = _booking_service(db).book_tickets(
        user_id=current_user.id,
        event_id=event_id,
        tickets=payload.tickets,
    )
    return BookingResponse.model_validate(booking)


@router.get("/bookings/me", response_model=list[BookingResponse])
def list_my_bookings(current_user: CurrentUser, db: DbSession) -> list[BookingResponse]:
    bookings = _booking_service(db).list_user_bookings(current_user.id)
    return [BookingResponse.model_validate(booking) for booking in bookings]


@router.post("/bookings/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int,
    current_user: CurrentUser,
    db: DbSession,
) -> BookingResponse:
    booking = _booking_service(db).cancel_booking(
        user_id=current_user.id,
        booking_id=booking_id,
    )
    return BookingResponse.model_validate(booking)
