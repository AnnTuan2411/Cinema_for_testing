from __future__ import annotations

from pydantic import BaseModel, Field, field_validator

from app.core.types import SHORT_MAX, SHORT_MIN, LengthLimitedEmail, PersonName


def _check_password_bytes(value: str) -> str:
    if len(value.encode("utf-8")) > 72:  # giới hạn của bcrypt
        raise ValueError("password_too_long")
    return value


class RegisterIn(BaseModel):
    email: LengthLimitedEmail
    password: str = Field(min_length=SHORT_MIN, max_length=SHORT_MAX)
    full_name: PersonName

    _pw = field_validator("password")(_check_password_bytes)


class LoginIn(BaseModel):
    email: LengthLimitedEmail
    password: str = Field(min_length=SHORT_MIN, max_length=SHORT_MAX)
