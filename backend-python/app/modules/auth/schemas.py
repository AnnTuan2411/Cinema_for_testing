from __future__ import annotations

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.core.types import PersonName


def _check_password_bytes(value: str) -> str:
    if len(value.encode("utf-8")) > 72:  # giới hạn của bcrypt
        raise ValueError("password_too_long")
    return value


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    full_name: PersonName = Field(min_length=2, max_length=100)

    _pw = field_validator("password")(_check_password_bytes)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)
