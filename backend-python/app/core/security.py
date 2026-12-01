"""Băm mật khẩu và JWT."""

from __future__ import annotations

from datetime import timedelta

import bcrypt
import jwt

from app.core.config import get_settings
from app.core.database import utcnow

ALGORITHM = "HS256"
COOKIE_NAME = "cinema_session"
_DUMMY_HASH = bcrypt.hashpw(b"dummy-password", bcrypt.gensalt(rounds=10)).decode()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode()


def verify_password(password: str, password_hash: str | None) -> bool:
    """Luôn chạy bcrypt (kể cả khi không có user) để thời gian phản hồi không lộ email."""
    target = (password_hash or _DUMMY_HASH).encode()
    try:
        ok = bcrypt.checkpw(password.encode("utf-8"), target)
    except ValueError:  # hash không hợp lệ (ví dụ tài khoản hệ thống `guest`)
        return False
    return ok and password_hash is not None


GUEST_COOKIE_NAME = "cinema_guest"
GUEST_TOKEN_HOURS = 2
MAX_GUEST_BOOKINGS = 10


def create_guest_token(booking_ids: list[int]) -> str:
    """Cookie khách: danh sách id đơn mà trình duyệt này được phép truy cập."""
    now = utcnow()
    payload = {
        "bids": booking_ids[-MAX_GUEST_BOOKINGS:],
        "iat": now,
        "exp": now + timedelta(hours=GUEST_TOKEN_HOURS),
    }
    return jwt.encode(payload, get_settings().secret_key, algorithm=ALGORITHM)


def decode_guest_token(token: str) -> list[int]:
    try:
        payload = jwt.decode(token, get_settings().secret_key, algorithms=[ALGORITHM])
        return [int(i) for i in payload.get("bids", [])]
    except (jwt.PyJWTError, ValueError, TypeError):
        return []


def create_access_token(user_id: int) -> str:
    settings = get_settings()
    now = utcnow()
    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": now + timedelta(minutes=settings.access_token_minutes),
    }
    return jwt.encode(payload, settings.secret_key, algorithm=ALGORITHM)


def decode_access_token(token: str) -> int | None:
    try:
        payload = jwt.decode(token, get_settings().secret_key, algorithms=[ALGORITHM])
        return int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        return None
