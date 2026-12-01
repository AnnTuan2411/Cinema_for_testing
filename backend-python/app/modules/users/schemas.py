from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.types import PersonName, PhoneNumber, validate_password_bytes

Gender = Literal["male", "female", "other"]
MIN_BIRTH_DATE = date(1900, 1, 1)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: str
    phone: str | None = None
    birth_date: date | None = None
    gender: Gender | None = None
    avatar_version: int = 0  # 0 = chưa có ảnh; ảnh lấy qua GET /profile/avatar?v=<version>


class AdminUserOut(BaseModel):
    """ADM-007: danh sách người dùng cho admin. CỐ Ý không có mật khẩu/băm/ảnh/phiên."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    phone: str | None
    birth_date: date | None
    gender: Gender | None
    role: str
    created_at: datetime


class ProfileUpdate(BaseModel):
    """PRF-001: email không nằm ở đây vì không đổi được (PRF-002)."""

    full_name: PersonName = Field(min_length=2, max_length=100)
    phone: PhoneNumber | None = None
    birth_date: date | None = None
    gender: Gender | None = None

    @field_validator("birth_date")
    @classmethod
    def _plausible_birth_date(cls, value: date | None) -> date | None:
        if value is not None and not (MIN_BIRTH_DATE <= value <= date.today()):
            raise ValueError("invalid_birth_date")
        return value

    @field_validator("phone", mode="before")
    @classmethod
    def _blank_phone_is_none(cls, value: object) -> object:
        return None if isinstance(value, str) and not value.strip() else value


class PasswordChange(BaseModel):
    current_password: str = Field(min_length=1, max_length=72)
    new_password: str = Field(min_length=8, max_length=72)

    _bytes = field_validator("new_password")(validate_password_bytes)
