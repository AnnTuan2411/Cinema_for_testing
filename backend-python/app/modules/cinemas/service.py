from __future__ import annotations

from sqlalchemy.orm import Session

from app.core.errors import NotFoundError
from app.modules.cinemas import repository
from app.modules.cinemas.models import Cinema, Room


def list_cinemas(db: Session) -> list[Cinema]:
    return repository.list_all(db)


def get_room(db: Session, room_id: int) -> Room:
    room = repository.get_room(db, room_id)
    if room is None:
        raise NotFoundError("room_not_found")
    return room
