from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

from app.core.types import LengthLimitedEmail, Pin
from app.modules.showtimes.schemas import ShowtimeOut

BookingStatus = Literal["pending", "paid", "cancelled", "expired"]
MAX_SEATS = 8


class ItemIn(BaseModel):
    combo_id: int = Field(ge=1)
    quantity: int = Field(ge=1, le=10)


class BookingIn(BaseModel):
    showtime_id: int = Field(ge=1)
    seat_codes: list[str] = Field(min_length=1, max_length=MAX_SEATS)
    items: list[ItemIn] = Field(default_factory=list, max_length=10)  # combo bắp nước (tuỳ chọn)


class BookingItemOut(BaseModel):
    combo_id: int | None
    name: str
    unit_price_vnd: int
    quantity: int


class GuestDetails(BaseModel):
    """Email + PIN khách nhập ở bước thanh toán (GST-004)."""

    email: LengthLimitedEmail
    pin: Pin


class LookupIn(BaseModel):
    ticket_code: str = Field(min_length=6, max_length=12)
    email: LengthLimitedEmail
    pin: Pin


class BookingOut(BaseModel):
    id: int
    status: BookingStatus
    total_vnd: int
    subtotal_vnd: int
    discount_percent: int
    discount_vnd: int
    concessions_vnd: int
    items: list[BookingItemOut]
    ticket_code: str
    seat_codes: list[str]
    expires_at: datetime
    created_at: datetime
    is_guest: bool
    checked_in_at: datetime | None
    showtime: ShowtimeOut
