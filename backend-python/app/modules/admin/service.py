"""Điều phối các service khác cho nghiệp vụ quản trị (không truy vấn riêng)."""

from __future__ import annotations

from typing import TYPE_CHECKING

from sqlalchemy.orm import Session

if TYPE_CHECKING:  # chỉ để gõ kiểu, không phụ thuộc runtime vào models của module khác
    from app.modules.bookings.models import Booking

from app.core.errors import ConflictError
from app.modules.admin.schemas import AdminBookingOut, StatsOut, VerifyTicketIn
from app.modules.bookings import service as bookings_service
from app.modules.movies import service as movies_service
from app.modules.showtimes import service as showtimes_service
from app.modules.users import service as users_service


def stats(db: Session) -> StatsOut:
    return StatsOut(
        movies=movies_service.count_movies(db),
        showtimes=showtimes_service.count_showtimes(db),
        **bookings_service.sales_summary(db),
        revenue_by_day=bookings_service.sales_by_day(db, 14),  # type: ignore[arg-type]
        top_movies=bookings_service.top_movies(db, 5),  # type: ignore[arg-type]
    )


def delete_movie(db: Session, movie_id: int) -> None:
    movies_service.get_movie(db, movie_id)
    if showtimes_service.movie_has_showtimes(db, movie_id):
        raise ConflictError("movie_has_showtimes")
    movies_service.delete_movie(db, movie_id)


def delete_showtime(db: Session, showtime_id: int) -> None:
    showtimes_service.get_showtime(db, showtime_id)
    if bookings_service.showtime_has_bookings(db, showtime_id):
        raise ConflictError("showtime_has_bookings")
    showtimes_service.delete_showtime(db, showtime_id)


def to_admin_booking(db: Session, booking: Booking) -> AdminBookingOut:
    base = bookings_service.to_out(booking)
    if booking.is_guest:  # khách: danh tính là email nhập lúc thanh toán
        return AdminBookingOut(**base.model_dump(), user_email=booking.guest_email or "", user_name="")
    user = users_service.get_user(db, booking.user_id)
    return AdminBookingOut(
        **base.model_dump(),
        user_email=user.email if user else "",
        user_name=user.full_name if user else "",
    )


def list_bookings(db: Session) -> list[AdminBookingOut]:
    return [to_admin_booking(db, b) for b in bookings_service.list_all(db)]


def verify_tickets(db: Session, data: VerifyTicketIn) -> list[AdminBookingOut]:
    found = bookings_service.find_for_checkin(
        db, ticket_code=data.ticket_code, email=data.email, pin=data.pin
    )
    return [to_admin_booking(db, b) for b in found]


def check_in(db: Session, booking_id: int) -> AdminBookingOut:
    return to_admin_booking(db, bookings_service.check_in(db, booking_id))
