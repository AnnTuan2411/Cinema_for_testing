"""Dependency xác thực/phân quyền dùng chung cho các router."""

from __future__ import annotations

from typing import Annotated

from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.errors import ForbiddenError, UnauthorizedError
from app.core.security import (
    COOKIE_NAME,
    GUEST_COOKIE_NAME,
    decode_access_token,
    decode_guest_token,
)
from app.modules.auth.actor import Actor
from app.modules.users import service as users_service
from app.modules.users.models import ROLE_ADMIN, User


def _user_from_cookie(request: Request, db: Session) -> User | None:
    token = request.cookies.get(COOKIE_NAME)
    user_id = decode_access_token(token) if token else None
    return users_service.get_user(db, user_id) if user_id else None


def get_current_user(request: Request, db: Annotated[Session, Depends(get_db)]) -> User:
    user = _user_from_cookie(request, db)
    if user is None:
        raise UnauthorizedError("not_authenticated")
    return user


def get_actor(request: Request, db: Annotated[Session, Depends(get_db)]) -> Actor:
    """Cho phép cả khách: user (nếu đã đăng nhập) + các đơn khách trong cookie."""
    guest_token = request.cookies.get(GUEST_COOKIE_NAME)
    guest_ids = frozenset(decode_guest_token(guest_token)) if guest_token else frozenset()
    return Actor(user=_user_from_cookie(request, db), guest_booking_ids=guest_ids)


def require_admin(user: Annotated[User, Depends(get_current_user)]) -> User:
    if user.role != ROLE_ADMIN:
        raise ForbiddenError("forbidden")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
CurrentActor = Annotated[Actor, Depends(get_actor)]
AdminUser = Annotated[User, Depends(require_admin)]
DbSession = Annotated[Session, Depends(get_db)]
