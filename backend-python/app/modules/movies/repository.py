from __future__ import annotations

from datetime import date

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

from app.modules.movies.models import Movie


def get(db: Session, movie_id: int) -> Movie | None:
    return db.get(Movie, movie_id)


def search(
    db: Session, *, q: str | None, genre: str | None, status: str | None, today: date
) -> list[Movie]:
    stmt: Select[tuple[Movie]] = select(Movie)
    if q:
        escaped = q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        stmt = stmt.where(Movie.title.ilike(f"%{escaped}%", escape="\\"))
    if status == "now_showing":
        stmt = stmt.where(Movie.release_date <= today)
    elif status == "coming_soon":
        stmt = stmt.where(Movie.release_date > today)
    movies = list(db.scalars(stmt.order_by(Movie.release_date.desc(), Movie.id)))
    if genre:
        movies = [m for m in movies if genre in (m.genres or [])]
    return movies


def get_poster(db: Session, movie_id: int) -> bytes | None:
    return db.scalar(select(Movie.poster_data).where(Movie.id == movie_id))


def count(db: Session) -> int:
    return db.scalar(select(func.count()).select_from(Movie)) or 0


def add(db: Session, movie: Movie) -> Movie:
    db.add(movie)
    db.commit()
    return movie


def save(db: Session, movie: Movie) -> Movie:
    db.commit()
    return movie


def delete(db: Session, movie: Movie) -> None:
    db.delete(movie)
    db.commit()
