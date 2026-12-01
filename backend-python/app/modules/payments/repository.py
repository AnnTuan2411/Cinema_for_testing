from __future__ import annotations

from sqlalchemy.orm import Session

from app.modules.payments.models import Payment


def add(db: Session, payment: Payment) -> Payment:
    db.add(payment)
    db.commit()  # đồng thời commit thay đổi trạng thái đơn trong cùng giao dịch
    return payment
