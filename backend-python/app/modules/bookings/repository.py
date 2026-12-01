from __future__ import annotations

from datetime import datetime

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.modules.bookings.models import (
    STATUS_EXPIRED,
    STATUS_PAID,
    STATUS_PENDING,
    Booking,
    BookingSeat,
)


def get(db: Session, booking_id: int) -> Booking | None:
    return db.get(Booking, booking_id)


def list_for_user(db: Session, user_id: int) -> list[Booking]:
    stmt = select(Booking).where(Booking.user_id == user_id).order_by(Booking.id.desc())
    return list(db.scalars(stmt))


def list_all(db: Session, limit: int = 200) -> list[Booking]:
    return list(db.scalars(select(Booking).order_by(Booking.id.desc()).limit(limit)))


def expire_stale(db: Session, now: datetime) -> list[tuple[int, int, int]]:
    """Đơn pending quá hạn -> expired và nhả ghế (xoá booking_seats).

    Trả về [(booking_id, showtime_id, user_id)] của các đơn vừa hết hạn (để phát sự kiện).
    """
    stale = [
        (row[0], row[1], row[2])
        for row in db.execute(
            select(Booking.id, Booking.showtime_id, Booking.user_id).where(
                Booking.status == STATUS_PENDING, Booking.expires_at <= now
            )
        )
    ]
    if not stale:
        return []
    stale_ids = [s[0] for s in stale]
    db.execute(update(Booking).where(Booking.id.in_(stale_ids)).values(status=STATUS_EXPIRED))
    db.execute(
        update(BookingSeat).where(BookingSeat.booking_id.in_(stale_ids)).values(lock_key=None)
    )
    db.commit()
    db.expire_all()
    return stale


def seat_rows_for_showtime(db: Session, showtime_id: int) -> list[tuple[str, str]]:
    """(seat_code, status đơn) của mọi ghế đang bị chiếm trong suất."""
    stmt = (
        select(BookingSeat.seat_code, Booking.status)
        .join(Booking, Booking.id == BookingSeat.booking_id)
        .where(BookingSeat.showtime_id == showtime_id, BookingSeat.lock_key.is_not(None))
    )
    return [(code, status) for code, status in db.execute(stmt)]


def get_by_ticket_code(db: Session, code: str) -> Booking | None:
    return db.scalar(select(Booking).where(Booking.ticket_code == code))


def list_paid_guest_by_email(db: Session, email: str) -> list[Booking]:
    stmt = select(Booking).where(
        Booking.is_guest.is_(True), Booking.status == STATUS_PAID, Booking.guest_email == email
    )
    return list(db.scalars(stmt.order_by(Booking.id.desc())))


def ticket_code_exists(db: Session, code: str) -> bool:
    return db.scalar(select(Booking.id).where(Booking.ticket_code == code)) is not None


def add(db: Session, booking: Booking) -> Booking:
    db.add(booking)
    db.commit()
    return booking


def release_seats(db: Session, booking: Booking) -> None:
    db.execute(update(BookingSeat).where(BookingSeat.booking_id == booking.id).values(lock_key=None))


def commit(db: Session) -> None:
    db.commit()


def list_paid_since(db: Session, since: datetime | None) -> list[Booking]:
    stmt = select(Booking).where(Booking.status == STATUS_PAID)
    if since is not None:
        stmt = stmt.where(Booking.created_at >= since)
    return list(db.scalars(stmt))


def paid_spend(db: Session, user_id: int) -> int:
    """Tổng tiền thực trả của các đơn đã thanh toán của tài khoản (không tính đơn khách)."""
    stmt = select(func.coalesce(func.sum(Booking.total_vnd), 0)).where(
        Booking.user_id == user_id, Booking.is_guest.is_(False), Booking.status == STATUS_PAID
    )
    return int(db.scalar(stmt) or 0)


def count_paid(db: Session) -> tuple[int, int]:
    """(số đơn đã trả, doanh thu)."""
    stmt = select(func.count(), func.coalesce(func.sum(Booking.total_vnd), 0)).where(
        Booking.status == STATUS_PAID
    )
    row = db.execute(stmt).one()
    return int(row[0]), int(row[1])


def count_tickets_paid(db: Session) -> int:
    stmt = (
        select(func.count())
        .select_from(BookingSeat)
        .join(Booking, Booking.id == BookingSeat.booking_id)
        .where(Booking.status == STATUS_PAID)
    )
    return db.scalar(stmt) or 0


def has_for_showtime(db: Session, showtime_id: int) -> bool:
    stmt = select(func.count()).select_from(Booking).where(Booking.showtime_id == showtime_id)
    return (db.scalar(stmt) or 0) > 0
