from __future__ import annotations

from datetime import date, datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.database import utcnow
from app.core.errors import ConflictError, NotFoundError
from app.modules.cinemas import service as cinemas_service
from app.modules.movies import service as movies_service
from app.modules.showtimes import repository, seatmap
from app.modules.showtimes.models import Showtime
from app.modules.showtimes.schemas import SeatMapOut, SeatOut, ShowtimeIn, ShowtimeOut

VN_TZ = timezone(timedelta(hours=7))  # Asia/Ho_Chi_Minh, không có DST
TURNAROUND = timedelta(minutes=15)


def to_out(showtime: Showtime) -> ShowtimeOut:
    return ShowtimeOut(
        id=showtime.id,
        movie_id=showtime.movie_id,
        movie_title=showtime.movie.title,
        room_id=showtime.room_id,
        room_name=showtime.room.name,
        cinema_id=showtime.room.cinema.id,
        cinema_name=showtime.room.cinema.name,
        starts_at=showtime.starts_at,
        price_vnd=showtime.price_vnd,
    )


def get_showtime(db: Session, showtime_id: int) -> Showtime:
    showtime = repository.get(db, showtime_id)
    if showtime is None:
        raise NotFoundError("showtime_not_found")
    return showtime


def list_showtimes(
    db: Session, *, movie_id: int | None = None, day: date | None = None, upcoming_only: bool = True
) -> list[Showtime]:
    start = end = None
    if day is not None:
        start = datetime(day.year, day.month, day.day, tzinfo=VN_TZ)
        end = start + timedelta(days=1)
    after = utcnow() if upcoming_only else None
    return repository.search(db, movie_id=movie_id, start=start, end=end, after=after)


def build_seat_map(showtime: Showtime, statuses: dict[str, str]) -> SeatMapOut:
    room = showtime.room
    seats = [
        SeatOut(
            code=s.code,
            row=s.row,
            col=s.col,
            kind=s.kind,  # type: ignore[arg-type]
            status=statuses.get(s.code, "available"),  # type: ignore[arg-type]
            price_vnd=s.price_vnd,
        )
        for s in seatmap.build_seats(room.seat_rows, room.seat_cols, showtime.price_vnd)
    ]
    return SeatMapOut(
        showtime_id=showtime.id, rows=room.seat_rows, cols=room.seat_cols, seats=seats
    )


def _assert_room_free(db: Session, data: ShowtimeIn, ignore_id: int | None) -> None:
    movie = movies_service.get_movie(db, data.movie_id)
    new_start = data.starts_at
    new_end = new_start + timedelta(minutes=movie.duration_minutes) + TURNAROUND
    for other in repository.list_in_room(db, data.room_id):
        if other.id == ignore_id:
            continue
        other_end = (
            other.starts_at + timedelta(minutes=other.movie.duration_minutes) + TURNAROUND
        )
        if new_start < other_end and other.starts_at < new_end:
            raise ConflictError("room_busy")


def create_showtime(db: Session, data: ShowtimeIn) -> Showtime:
    cinemas_service.get_room(db, data.room_id)
    _assert_room_free(db, data, None)
    return repository.add(db, Showtime(**data.model_dump()))


def update_showtime(db: Session, showtime_id: int, data: ShowtimeIn) -> Showtime:
    showtime = get_showtime(db, showtime_id)
    cinemas_service.get_room(db, data.room_id)
    _assert_room_free(db, data, showtime_id)
    for field, value in data.model_dump().items():
        setattr(showtime, field, value)
    return repository.save(db, showtime)


def delete_showtime(db: Session, showtime_id: int) -> None:
    repository.delete(db, get_showtime(db, showtime_id))


def movie_has_showtimes(db: Session, movie_id: int) -> bool:
    return repository.exists_for_movie(db, movie_id)


def count_showtimes(db: Session) -> int:
    return repository.count(db)
