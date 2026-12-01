from __future__ import annotations

from fastapi import APIRouter, status

from app.modules.auth.deps import CurrentActor, DbSession
from app.modules.payments import service
from app.modules.payments.schemas import PaymentIn, PaymentOut

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post("", response_model=PaymentOut, status_code=status.HTTP_201_CREATED)
def create_payment(data: PaymentIn, actor: CurrentActor, db: DbSession) -> PaymentOut:
    return PaymentOut.model_validate(service.pay(db, actor, data))
