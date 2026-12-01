from __future__ import annotations

from fastapi import APIRouter, status

from app.modules.auth.deps import CurrentUser, DbSession
from app.modules.bookings import service as bookings_service
from app.modules.memberships import service
from app.modules.memberships.schemas import MembershipOut

router = APIRouter(prefix="/membership", tags=["membership"])


def _status(db: DbSession, user: CurrentUser) -> MembershipOut:
    spend = bookings_service.paid_spend(db, user.id)
    return service.build_status(service.get_card(db, user.id), spend, service.is_eligible(user))


@router.get("", response_model=MembershipOut)
def get_membership(user: CurrentUser, db: DbSession) -> MembershipOut:
    return _status(db, user)


@router.post("/register", response_model=MembershipOut, status_code=status.HTTP_201_CREATED)
def register_membership(user: CurrentUser, db: DbSession) -> MembershipOut:
    service.register(db, user)
    return _status(db, user)
