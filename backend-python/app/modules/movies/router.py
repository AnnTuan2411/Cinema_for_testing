from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Query, Response

from app.modules.auth.deps import DbSession
from app.modules.movies import service
from app.modules.movies.schemas import MovieOut, MovieStatus

router = APIRouter(prefix="/movies", tags=["movies"])


@router.get("", response_model=list[MovieOut])
def list_movies(
    db: DbSession,
    q: Annotated[str | None, Query(max_length=100)] = None,
    genre: Annotated[str | None, Query(max_length=20)] = None,
    status: MovieStatus | None = None,
) -> list[MovieOut]:
    movies = service.list_movies(db, q=q, genre=genre, status=status)
    return [MovieOut.model_validate(m) for m in movies]


@router.get("/{movie_id}/poster")
def get_poster(movie_id: int, db: DbSession) -> Response:
    """Ảnh công khai; URL có `?v=<poster_version>` nên cache được lâu."""
    return Response(
        content=service.get_poster_bytes(db, movie_id),
        media_type="image/webp",
        headers={"Cache-Control": "public, max-age=31536000, immutable"},
    )


@router.get("/{movie_id}", response_model=MovieOut)
def get_movie(movie_id: int, db: DbSession) -> MovieOut:
    return MovieOut.model_validate(service.get_movie(db, movie_id))
