from __future__ import annotations

from datetime import date
from typing import Annotated

from fastapi import APIRouter, Query

from app.modules.auth.deps import DbSession
from app.modules.bookings import service as bookings_service
from app.modules.showtimes import service
from app.modules.showtimes.schemas import SeatMapOut, ShowtimeOut

router = APIRouter(prefix="/showtimes", tags=["showtimes"])


@router.get("", response_model=list[ShowtimeOut])
def list_showtimes(
    db: DbSession,
    movie_id: int | None = None,
    day: Annotated[date | None, Query(alias="date")] = None,
) -> list[ShowtimeOut]:
    return [service.to_out(s) for s in service.list_showtimes(db, movie_id=movie_id, day=day)]


@router.get("/{showtime_id}", response_model=ShowtimeOut)
def get_showtime(showtime_id: int, db: DbSession) -> ShowtimeOut:
    return service.to_out(service.get_showtime(db, showtime_id))


@router.get("/{showtime_id}/seats", response_model=SeatMapOut)
def get_seats(showtime_id: int, db: DbSession) -> SeatMapOut:
    showtime = service.get_showtime(db, showtime_id)
    statuses = bookings_service.seat_statuses(db, showtime_id)
    return service.build_seat_map(showtime, statuses)
