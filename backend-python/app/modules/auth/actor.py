"""Người thực hiện request: tài khoản đăng nhập HOẶC khách (cookie danh sách đơn)."""

from __future__ import annotations

from dataclasses import dataclass, field

from app.modules.users.models import User


@dataclass(frozen=True)
class Actor:
    user: User | None = None
    guest_booking_ids: frozenset[int] = field(default_factory=frozenset)
