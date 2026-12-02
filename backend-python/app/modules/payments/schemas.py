from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.core.types import LengthLimitedEmail, Pin

PaymentMethod = Literal["card", "ewallet", "bank_transfer"]


class PaymentIn(BaseModel):
    booking_id: int = Field(ge=1)
    method: PaymentMethod
    # Chỉ bắt buộc với đơn của khách (GST-004); người đăng nhập bỏ qua.
    email: LengthLimitedEmail | None = None
    pin: Pin | None = None


class PaymentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    booking_id: int
    method: PaymentMethod
    amount_vnd: int
    status: str
    reference: str
    created_at: datetime
