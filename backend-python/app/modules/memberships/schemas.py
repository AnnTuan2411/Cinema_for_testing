from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel

TierKey = Literal["bronze", "silver", "gold", "diamond"]


class TierOut(BaseModel):
    key: TierKey
    threshold_vnd: int
    discount_percent: int


class MembershipOut(BaseModel):
    eligible: bool  # MEM-009: chỉ người dùng thường (role=user)
    registered: bool
    card_number: str | None
    registered_at: datetime | None
    tier: TierKey | None
    discount_percent: int
    lifetime_spend_vnd: int
    next_tier: TierKey | None
    next_threshold_vnd: int | None
    remaining_vnd: int | None
    progress_percent: int
    tiers: list[TierOut]
