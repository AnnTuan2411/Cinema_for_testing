from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.modules.concessions.models import Combo


def get(db: Session, combo_id: int) -> Combo | None:
    return db.get(Combo, combo_id)


def get_many(db: Session, ids: list[int]) -> list[Combo]:
    return list(db.scalars(select(Combo).where(Combo.id.in_(ids)))) if ids else []


def list_combos(db: Session, *, only_active: bool) -> list[Combo]:
    stmt = select(Combo)
    if only_active:
        stmt = stmt.where(Combo.is_active.is_(True))
    return list(db.scalars(stmt.order_by(Combo.sort_order, Combo.id)))


def get_image(db: Session, combo_id: int) -> bytes | None:
    return db.scalar(select(Combo.image_data).where(Combo.id == combo_id))


def count(db: Session) -> int:
    return db.scalar(select(func.count()).select_from(Combo)) or 0


def add(db: Session, combo: Combo) -> Combo:
    db.add(combo)
    db.commit()
    return combo


def save(db: Session, combo: Combo) -> Combo:
    db.commit()
    return combo


def delete(db: Session, combo: Combo) -> None:
    db.delete(combo)
    db.commit()
