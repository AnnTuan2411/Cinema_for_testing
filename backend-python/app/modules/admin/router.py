from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request, Response, status

from app.core.images import ADMIN_IMAGE_MAX_BYTES, read_limited_body
from app.modules.admin import service
from app.modules.admin.schemas import AdminBookingOut, StatsOut, VerifyTicketIn
from app.modules.auth.deps import DbSession, require_admin
from app.modules.concessions import service as concessions_service
from app.modules.concessions.schemas import ComboIn, ComboOut
from app.modules.movies import service as movies_service
from app.modules.movies.schemas import MovieCreate, MovieOut, MovieUpdate
from app.modules.showtimes import service as showtimes_service
from app.modules.showtimes.schemas import ShowtimeIn, ShowtimeOut
from app.modules.users import service as users_service
from app.modules.users.schemas import AdminUserOut

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/stats", response_model=StatsOut)
def stats(db: DbSession) -> StatsOut:
    return service.stats(db)


@router.post("/movies", response_model=MovieOut, status_code=status.HTTP_201_CREATED)
def create_movie(data: MovieCreate, db: DbSession) -> MovieOut:
    return MovieOut.model_validate(movies_service.create_movie(db, data))


@router.put("/movies/{movie_id}", response_model=MovieOut)
def update_movie(movie_id: int, data: MovieUpdate, db: DbSession) -> MovieOut:
    return MovieOut.model_validate(movies_service.update_movie(db, movie_id, data))


@router.delete("/movies/{movie_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_movie(movie_id: int, db: DbSession) -> Response:
    service.delete_movie(db, movie_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.put("/movies/{movie_id}/poster", response_model=MovieOut)
async def upload_poster(movie_id: int, request: Request, db: DbSession) -> MovieOut:
    """ADM-009: thân request là byte ảnh thô (tối đa 4 MB, đọc luồng)."""
    raw = await read_limited_body(request, ADMIN_IMAGE_MAX_BYTES)
    return MovieOut.model_validate(movies_service.set_poster(db, movie_id, raw))


@router.delete("/movies/{movie_id}/poster", response_model=MovieOut)
def delete_poster(movie_id: int, db: DbSession) -> MovieOut:
    return MovieOut.model_validate(movies_service.remove_poster(db, movie_id))


@router.get("/showtimes", response_model=list[ShowtimeOut])
def list_showtimes(db: DbSession) -> list[ShowtimeOut]:
    items = showtimes_service.list_showtimes(db, upcoming_only=False)
    return [showtimes_service.to_out(s) for s in items]


@router.post("/showtimes", response_model=ShowtimeOut, status_code=status.HTTP_201_CREATED)
def create_showtime(data: ShowtimeIn, db: DbSession) -> ShowtimeOut:
    return showtimes_service.to_out(showtimes_service.create_showtime(db, data))


@router.put("/showtimes/{showtime_id}", response_model=ShowtimeOut)
def update_showtime(showtime_id: int, data: ShowtimeIn, db: DbSession) -> ShowtimeOut:
    return showtimes_service.to_out(showtimes_service.update_showtime(db, showtime_id, data))


@router.delete("/showtimes/{showtime_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_showtime(showtime_id: int, db: DbSession) -> Response:
    service.delete_showtime(db, showtime_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/tickets/verify", response_model=list[AdminBookingOut])
def verify_tickets(data: VerifyTicketIn, db: DbSession) -> list[AdminBookingOut]:
    return service.verify_tickets(db, data)


@router.post("/tickets/{booking_id}/check-in", response_model=AdminBookingOut)
def check_in_ticket(booking_id: int, db: DbSession) -> AdminBookingOut:
    return service.check_in(db, booking_id)


@router.get("/users", response_model=list[AdminUserOut])
def list_users(db: DbSession, q: Annotated[str | None, Query(max_length=100)] = None) -> list[AdminUserOut]:
    """ADM-007: CHỈ ĐỌC. Không có endpoint sửa/xoá/khoá người dùng."""
    return [AdminUserOut.model_validate(u) for u in users_service.list_for_admin(db, q)]


@router.get("/combos", response_model=list[ComboOut])
def list_combos(db: DbSession) -> list[ComboOut]:
    return [ComboOut.model_validate(c) for c in concessions_service.list_all(db)]


@router.post("/combos", response_model=ComboOut, status_code=status.HTTP_201_CREATED)
def create_combo(data: ComboIn, db: DbSession) -> ComboOut:
    return ComboOut.model_validate(concessions_service.create_combo(db, data))


@router.put("/combos/{combo_id}", response_model=ComboOut)
def update_combo(combo_id: int, data: ComboIn, db: DbSession) -> ComboOut:
    return ComboOut.model_validate(concessions_service.update_combo(db, combo_id, data))


@router.put("/combos/{combo_id}/image", response_model=ComboOut)
async def upload_combo_image(combo_id: int, request: Request, db: DbSession) -> ComboOut:
    raw = await read_limited_body(request, ADMIN_IMAGE_MAX_BYTES)
    return ComboOut.model_validate(concessions_service.set_image(db, combo_id, raw))


@router.delete("/combos/{combo_id}/image", response_model=ComboOut)
def delete_combo_image(combo_id: int, db: DbSession) -> ComboOut:
    return ComboOut.model_validate(concessions_service.remove_image(db, combo_id))


@router.delete("/combos/{combo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_combo(combo_id: int, db: DbSession) -> Response:
    concessions_service.delete_combo(db, combo_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/bookings", response_model=list[AdminBookingOut])
def list_bookings(db: DbSession) -> list[AdminBookingOut]:
    return service.list_bookings(db)
