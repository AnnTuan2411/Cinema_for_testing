from __future__ import annotations

from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.modules.showtimes.models import Showtime


def get(db: Session, showtime_id: int) -> Showtime | None:
    return db.get(Showtime, showtime_id)


def search(
    db: Session,
    *,
    movie_id: int | None,
    start: datetime | None,
    end: datetime | None,
    after: datetime | None,
) -> list[Showtime]:
    stmt = select(Showtime)
    if movie_id is not None:
        stmt = stmt.where(Showtime.movie_id == movie_id)
    if start is not None:
        stmt = stmt.where(Showtime.starts_at >= start)
    if end is not None:
        stmt = stmt.where(Showtime.starts_at < end)
    if after is not None:
        stmt = stmt.where(Showtime.starts_at > after)
    return list(db.scalars(stmt.order_by(Showtime.starts_at, Showtime.id)))


def list_in_room(db: Session, room_id: int) -> list[Showtime]:
    return list(db.scalars(select(Showtime).where(Showtime.room_id == room_id)))


def exists_for_movie(db: Session, movie_id: int) -> bool:
    stmt = select(func.count()).select_from(Showtime).where(Showtime.movie_id == movie_id)
    return (db.scalar(stmt) or 0) > 0


def count(db: Session) -> int:
    return db.scalar(select(func.count()).select_from(Showtime)) or 0


def add(db: Session, showtime: Showtime) -> Showtime:
    db.add(showtime)
    db.commit()
    return showtime


def save(db: Session, showtime: Showtime) -> Showtime:
    db.commit()
    return showtime


def delete(db: Session, showtime: Showtime) -> None:
    db.delete(showtime)
    db.commit()
