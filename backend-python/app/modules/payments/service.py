"""Thanh toán GIẢ LẬP: không thu thập thẻ/tài khoản thật (PAY-002)."""

from __future__ import annotations

import secrets

from sqlalchemy.orm import Session

from app.modules.auth.actor import Actor
from app.modules.bookings import service as bookings_service
from app.modules.bookings.schemas import GuestDetails
from app.modules.payments import repository
from app.modules.payments.models import Payment
from app.modules.payments.schemas import PaymentIn

STATUS_SUCCEEDED = "succeeded"


def pay(db: Session, actor: Actor, data: PaymentIn) -> Payment:
    guest = GuestDetails(email=data.email, pin=data.pin) if data.email and data.pin else None
    booking = bookings_service.mark_paid(db, actor, data.booking_id, guest)
    payment = Payment(
        booking_id=booking.id,
        method=data.method,
        amount_vnd=booking.total_vnd,  # số tiền luôn lấy từ server
        status=STATUS_SUCCEEDED,
        reference="SIM-" + secrets.token_hex(8).upper(),
    )
    saved = repository.add(db, payment)
    bookings_service.notify(booking)  # sau khi thanh toán và trạng thái paid đã commit
    return saved
