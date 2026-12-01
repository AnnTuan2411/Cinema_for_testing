from __future__ import annotations

from fastapi import Response

from app.core.config import get_settings
from app.core.security import COOKIE_NAME, GUEST_COOKIE_NAME, GUEST_TOKEN_HOURS, create_guest_token


def set_session_cookie(response: Response, token: str) -> None:
    settings = get_settings()
    response.set_cookie(
        COOKIE_NAME,
        token,
        max_age=settings.access_token_minutes * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
    )


def set_guest_cookie(response: Response, booking_ids: list[int]) -> None:
    """GST-003: cookie HttpOnly chứa danh sách đơn khách được phép truy cập."""
    response.set_cookie(
        GUEST_COOKIE_NAME,
        create_guest_token(booking_ids),
        max_age=GUEST_TOKEN_HOURS * 3600,
        httponly=True,
        secure=get_settings().cookie_secure,
        samesite="lax",
        path="/",
    )
