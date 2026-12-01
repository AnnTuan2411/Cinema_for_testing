from __future__ import annotations

from sqlalchemy import LargeBinary, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base

KINDS = ("popcorn", "drink", "combo")


class Combo(Base):
    __tablename__ = "combos"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80))
    description: Mapped[str] = mapped_column(String(200), default="")
    price_vnd: Mapped[int]
    kind: Mapped[str] = mapped_column(String(10), default="combo")
    hue: Mapped[int] = mapped_column(default=30)
    is_active: Mapped[bool] = mapped_column(default=True)
    sort_order: Mapped[int] = mapped_column(default=0)
    # Ảnh combo đã nén WebP 480×360 (CON-010); version tăng mỗi lần đổi để làm mới cache.
    image_data: Mapped[bytes | None] = mapped_column(LargeBinary, nullable=True, deferred=True)
    image_version: Mapped[int] = mapped_column(default=0, server_default="0")
