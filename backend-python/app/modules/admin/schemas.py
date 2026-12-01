from __future__ import annotations

from pydantic import BaseModel, EmailStr, Field

from app.core.types import Pin
from app.modules.bookings.schemas import BookingOut


class DailyPoint(BaseModel):
    date: str  # YYYY-MM-DD theo giờ Việt Nam
    revenue_vnd: int
    tickets: int


class MoviePoint(BaseModel):
    movie_id: int
    title: str
    tickets: int
    revenue_vnd: int


class StatsOut(BaseModel):
    movies: int
    showtimes: int
    paid_orders: int
    tickets_sold: int
    revenue_vnd: int
    revenue_by_day: list[DailyPoint]
    top_movies: list[MoviePoint]


class AdminBookingOut(BookingOut):
    user_email: str
    user_name: str


class VerifyTicketIn(BaseModel):
    """GST-008: mã vé HOẶC email; PIN bắt buộc với vé của khách."""

    ticket_code: str | None = Field(default=None, min_length=6, max_length=12)
    email: EmailStr | None = None
    pin: Pin | None = None
