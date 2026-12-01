from __future__ import annotations

from datetime import datetime

from sqlalchemy import ForeignKey, Index, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base, UTCDateTime, utcnow

STATUS_PENDING = "pending"
STATUS_PAID = "paid"
STATUS_CANCELLED = "cancelled"
STATUS_EXPIRED = "expired"


class Booking(Base):
    __tablename__ = "bookings"
    __table_args__ = (Index("ix_bookings_user_created", "user_id", "created_at"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"))
    showtime_id: Mapped[int] = mapped_column(ForeignKey("showtimes.id", ondelete="RESTRICT"))
    status: Mapped[str] = mapped_column(String(10), default=STATUS_PENDING, index=True)
    total_vnd: Mapped[int]  # tiền thực trả = subtotal_vnd - discount_vnd
    subtotal_vnd: Mapped[int] = mapped_column(default=0, server_default="0")
    discount_percent: Mapped[int] = mapped_column(default=0, server_default="0")
    discount_vnd: Mapped[int] = mapped_column(default=0, server_default="0")
    concessions_vnd: Mapped[int] = mapped_column(default=0, server_default="0")
    ticket_code: Mapped[str] = mapped_column(String(12), unique=True)
    expires_at: Mapped[datetime] = mapped_column(UTCDateTime)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)

    # Đơn của khách (GST-*): user_id trỏ tới tài khoản hệ thống `guest`.
    is_guest: Mapped[bool] = mapped_column(default=False, server_default="0")
    guest_email: Mapped[str | None] = mapped_column(String(254), nullable=True)
    pin_hash: Mapped[str | None] = mapped_column(String(128), nullable=True)
    pin_failures: Mapped[int] = mapped_column(default=0, server_default="0")
    checked_in_at: Mapped[datetime | None] = mapped_column(UTCDateTime, nullable=True)

    seats: Mapped[list[BookingSeat]] = relationship(
        back_populates="booking", cascade="all, delete-orphan", lazy="selectin"
    )
    items: Mapped[list[BookingItem]] = relationship(
        back_populates="booking", cascade="all, delete-orphan", lazy="selectin",
        order_by="BookingItem.id",
    )
    showtime: Mapped["Showtime"] = relationship(lazy="joined")  # noqa: F821


class BookingItem(Base):
    """Combo bắp nước trong đơn; lưu ảnh chụp tên + đơn giá (đổi/xoá combo không ảnh hưởng đơn cũ)."""

    __tablename__ = "booking_items"

    id: Mapped[int] = mapped_column(primary_key=True)
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"))
    combo_id: Mapped[int | None] = mapped_column(
        ForeignKey("combos.id", ondelete="SET NULL"), nullable=True
    )
    name: Mapped[str] = mapped_column(String(80))
    unit_price_vnd: Mapped[int]
    quantity: Mapped[int]

    booking: Mapped[Booking] = relationship(back_populates="items")


class BookingSeat(Base):
    """Ghế của một đơn (giữ lịch sử).

    `lock_key` = seat_code khi ghế đang bị giữ/đã bán, NULL khi đã nhả. Ràng buộc duy nhất trên
    (showtime_id, lock_key) chống đặt trùng ở tầng CSDL; NULL không xung đột nhau.
    """

    __tablename__ = "booking_seats"
    __table_args__ = (UniqueConstraint("showtime_id", "lock_key", name="uq_showtime_seat_lock"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    booking_id: Mapped[int] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"))
    showtime_id: Mapped[int] = mapped_column(ForeignKey("showtimes.id", ondelete="RESTRICT"))
    seat_code: Mapped[str] = mapped_column(String(4))
    lock_key: Mapped[str | None] = mapped_column(String(4), nullable=True)
    price_vnd: Mapped[int]

    booking: Mapped[Booking] = relationship(back_populates="seats")
