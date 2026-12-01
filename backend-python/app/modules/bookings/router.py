from __future__ import annotations

from fastapi import APIRouter, Response, status

from app.modules.auth.cookies import set_guest_cookie
from app.modules.auth.deps import CurrentActor, CurrentUser, DbSession
from app.modules.bookings import service
from app.modules.bookings.schemas import BookingIn, BookingOut, LookupIn

router = APIRouter(prefix="/bookings", tags=["bookings"])


@router.post("", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(
    data: BookingIn, actor: CurrentActor, db: DbSession, response: Response
) -> BookingOut:
    booking = service.create_booking(db, actor, data)
    if booking.is_guest:
        set_guest_cookie(response, [*sorted(actor.guest_booking_ids), booking.id])
    return service.to_out(booking)


@router.get("/me", response_model=list[BookingOut])
def my_bookings(user: CurrentUser, db: DbSession) -> list[BookingOut]:
    return [service.to_out(b) for b in service.list_mine(db, user)]


@router.post("/lookup", response_model=BookingOut)
def lookup_ticket(data: LookupIn, db: DbSession) -> BookingOut:
    return service.to_out(service.lookup_guest_ticket(db, data))


@router.get("/{booking_id}", response_model=BookingOut)
def get_booking(booking_id: int, actor: CurrentActor, db: DbSession) -> BookingOut:
    return service.to_out(service.get_owned(db, actor, booking_id))


@router.post("/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(booking_id: int, actor: CurrentActor, db: DbSession) -> BookingOut:
    return service.to_out(service.cancel(db, actor, booking_id))
