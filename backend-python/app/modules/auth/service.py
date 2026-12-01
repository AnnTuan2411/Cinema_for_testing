from __future__ import annotations

from sqlalchemy.orm import Session

from app.core.errors import UnauthorizedError
from app.core.security import create_access_token, verify_password
from app.modules.auth.schemas import LoginIn, RegisterIn
from app.modules.users import service as users_service
from app.modules.users.models import User


def register(db: Session, data: RegisterIn) -> tuple[User, str]:
    user = users_service.create_user(
        db, email=data.email, full_name=data.full_name, password=data.password
    )
    return user, create_access_token(user.id)


def login(db: Session, data: LoginIn) -> tuple[User, str]:
    user = users_service.find_by_email(db, data.email)
    if not verify_password(data.password, user.password_hash if user else None) or user is None:
        raise UnauthorizedError("invalid_credentials")
    return user, create_access_token(user.id)
