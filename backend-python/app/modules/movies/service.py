from __future__ import annotations

from datetime import date

from sqlalchemy.orm import Session

from app.core.errors import NotFoundError
from app.core.images import POSTER_SIZE, process_image
from app.modules.movies import repository
from app.modules.movies.models import Movie
from app.modules.movies.schemas import MovieCreate, MovieUpdate


def list_movies(
    db: Session, *, q: str | None = None, genre: str | None = None, status: str | None = None
) -> list[Movie]:
    return repository.search(db, q=q, genre=genre, status=status, today=date.today())


def get_movie(db: Session, movie_id: int) -> Movie:
    movie = repository.get(db, movie_id)
    if movie is None:
        raise NotFoundError("movie_not_found")
    return movie


def count_movies(db: Session) -> int:
    return repository.count(db)


def create_movie(db: Session, data: MovieCreate) -> Movie:
    return repository.add(db, Movie(**data.model_dump()))


def update_movie(db: Session, movie_id: int, data: MovieUpdate) -> Movie:
    movie = get_movie(db, movie_id)
    for field, value in data.model_dump().items():
        setattr(movie, field, value)
    return repository.save(db, movie)


def set_poster(db: Session, movie_id: int, raw: bytes) -> Movie:
    """MOV-006: ảnh được xác thực và mã hoá lại thành WebP 400×600 trước khi lưu."""
    movie = get_movie(db, movie_id)
    movie.poster_data = process_image(raw, POSTER_SIZE)
    movie.poster_version += 1
    return repository.save(db, movie)


def remove_poster(db: Session, movie_id: int) -> Movie:
    movie = get_movie(db, movie_id)
    movie.poster_data = None
    movie.poster_version = 0
    return repository.save(db, movie)


def get_poster_bytes(db: Session, movie_id: int) -> bytes:
    get_movie(db, movie_id)
    data = repository.get_poster(db, movie_id)
    if not data:
        raise NotFoundError("poster_not_found")
    return data


def delete_movie(db: Session, movie_id: int) -> None:
    repository.delete(db, get_movie(db, movie_id))
