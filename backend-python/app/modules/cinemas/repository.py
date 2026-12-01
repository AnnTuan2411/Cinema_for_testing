from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.modules.cinemas.models import Cinema, Room


def list_all(db: Session) -> list[Cinema]:
    stmt = select(Cinema).options(selectinload(Cinema.rooms)).order_by(Cinema.id)
    return list(db.scalars(stmt))


def get_room(db: Session, room_id: int) -> Room | None:
    return db.get(Room, room_id)
