"""Danh mục combo bắp nước. Không import module bookings (bookings gọi sang đây)."""

from __future__ import annotations

from dataclasses import dataclass

from sqlalchemy.orm import Session

from app.core.errors import NotFoundError, UnprocessableError
from app.core.images import COMBO_SIZE, process_image
from app.modules.concessions import repository
from app.modules.concessions.models import Combo
from app.modules.concessions.schemas import ComboIn


@dataclass(frozen=True)
class PricedItem:
    """Ảnh chụp tên + đơn giá tại thời điểm đặt (CON-003)."""

    combo_id: int
    name: str
    unit_price_vnd: int
    quantity: int


def list_active(db: Session) -> list[Combo]:
    return repository.list_combos(db, only_active=True)


def list_all(db: Session) -> list[Combo]:
    return repository.list_combos(db, only_active=False)


def count_combos(db: Session) -> int:
    return repository.count(db)


def get_combo(db: Session, combo_id: int) -> Combo:
    combo = repository.get(db, combo_id)
    if combo is None:
        raise NotFoundError("combo_not_found")
    return combo


def create_combo(db: Session, data: ComboIn) -> Combo:
    return repository.add(db, Combo(**data.model_dump()))


def update_combo(db: Session, combo_id: int, data: ComboIn) -> Combo:
    combo = get_combo(db, combo_id)
    for field, value in data.model_dump().items():
        setattr(combo, field, value)
    return repository.save(db, combo)


def set_image(db: Session, combo_id: int, raw: bytes) -> Combo:
    """CON-010: ảnh được xác thực và mã hoá lại thành WebP 480×360 trước khi lưu."""
    combo = get_combo(db, combo_id)
    combo.image_data = process_image(raw, COMBO_SIZE)
    combo.image_version += 1
    return repository.save(db, combo)


def remove_image(db: Session, combo_id: int) -> Combo:
    combo = get_combo(db, combo_id)
    combo.image_data = None
    combo.image_version = 0
    return repository.save(db, combo)


def get_image_bytes(db: Session, combo_id: int) -> bytes:
    get_combo(db, combo_id)
    data = repository.get_image(db, combo_id)
    if not data:
        raise NotFoundError("image_not_found")
    return data


def delete_combo(db: Session, combo_id: int) -> None:
    repository.delete(db, get_combo(db, combo_id))


def price_items(db: Session, requested: list[tuple[int, int]]) -> list[PricedItem]:
    """CON-003/007: giá do server; combo ẩn hoặc không tồn tại → 422 `combo_unavailable`."""
    merged: dict[int, int] = {}
    for combo_id, quantity in requested:
        merged[combo_id] = merged.get(combo_id, 0) + quantity
    if any(qty > 10 for qty in merged.values()):
        raise UnprocessableError("invalid_items")
    found = {c.id: c for c in repository.get_many(db, list(merged))}
    priced: list[PricedItem] = []
    for combo_id, quantity in merged.items():
        combo = found.get(combo_id)
        if combo is None or not combo.is_active:
            raise UnprocessableError("combo_unavailable")
        priced.append(PricedItem(combo.id, combo.name, combo.price_vnd, quantity))
    return priced
