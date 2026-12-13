from datetime import UTC, date, datetime, time
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, StrictInt, field_validator, model_validator


def _strip_required(value: str, field_label: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_label} must not be blank.")
    return cleaned


class EventBase(BaseModel):
    event_code: str = Field(min_length=1, max_length=64)
    name: str = Field(min_length=1, max_length=200)
    venue: str = Field(min_length=1, max_length=200)
    category: str = Field(min_length=1, max_length=80)
    event_datetime: datetime
    ticket_price: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    seats_available: StrictInt = Field(ge=0)

    @field_validator("event_code", "name", "venue", "category")
    @classmethod
    def validate_non_blank(cls, value: str, info) -> str:
        return _strip_required(value, info.field_name)

    @field_validator("event_datetime")
    @classmethod
    def ensure_timezone(cls, value: datetime) -> datetime:
        return value if value.tzinfo is not None else value.replace(tzinfo=UTC)


class EventCreateRequest(EventBase):
    pass


class EventUpdateRequest(EventBase):
    pass


class AddSeatsRequest(BaseModel):
    seats: StrictInt = Field(ge=1)


class EventSearchQuery(BaseModel):
    name: str | None = None
    venue: str | None = None
    category: str | None = None
    start_date: datetime | date | None = None
    end_date: datetime | date | None = None
    min_price: Decimal | None = Field(default=None, ge=0)
    max_price: Decimal | None = Field(default=None, ge=0)
    upcoming_only: bool = False

    @property
    def start_datetime(self) -> datetime | None:
        if self.start_date is None:
            return None
        if isinstance(self.start_date, datetime):
            return (
                self.start_date
                if self.start_date.tzinfo is not None
                else self.start_date.replace(tzinfo=UTC)
            )
        return datetime.combine(self.start_date, time.min, tzinfo=UTC)

    @property
    def end_datetime(self) -> datetime | None:
        if self.end_date is None:
            return None
        if isinstance(self.end_date, datetime):
            return (
                self.end_date
                if self.end_date.tzinfo is not None
                else self.end_date.replace(tzinfo=UTC)
            )
        return datetime.combine(self.end_date, time.max, tzinfo=UTC)

    @model_validator(mode="after")
    def validate_ranges(self) -> "EventSearchQuery":
        if (
            self.min_price is not None
            and self.max_price is not None
            and self.min_price > self.max_price
        ):
            raise ValueError("min_price cannot exceed max_price.")
        if (
            self.start_datetime is not None
            and self.end_datetime is not None
            and self.start_datetime > self.end_datetime
        ):
            raise ValueError("start_date cannot be after end_date.")
        return self


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_code: str
    name: str
    venue: str
    category: str
    event_datetime: datetime
    ticket_price: Decimal
    seats_available: int
    created_at: datetime
    updated_at: datetime
