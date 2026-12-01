"""Kiểu dữ liệu dùng chung: văn bản thuần đã làm sạch (SEC-XSS-005)."""

from __future__ import annotations

import re
import unicodedata
from typing import Annotated

from pydantic import AfterValidator, StringConstraints

_CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f​-‏ -‮⁦-⁩]")
_PERSON_NAME = re.compile(r"^[^\W\d_]+(?:[ .'\-][^\W\d_]+)*\.?$")


def clean_text(value: str) -> str:
    """Chuẩn hoá NFC, bỏ ký tự điều khiển/ẩn. KHÔNG bỏ `<`: dữ liệu luôn được render dạng text."""
    return _CONTROL_CHARS.sub("", unicodedata.normalize("NFC", value)).strip()


def validate_person_name(value: str) -> str:
    value = clean_text(value)
    if not _PERSON_NAME.match(value):
        raise ValueError("invalid_name")
    return value


_PHONE_SEPARATORS = re.compile(r"[\s.\-()]")
_VN_MOBILE = re.compile(r"^0[35789][0-9]{8}$")


def validate_phone(value: str) -> str:
    """Di động Việt Nam: nhận 0xxxxxxxxx hoặc +84xxxxxxxxx, lưu dạng 0xxxxxxxxx."""
    digits = _PHONE_SEPARATORS.sub("", value)
    if digits.startswith("+84"):
        digits = "0" + digits[3:]
    if not _VN_MOBILE.match(digits):
        raise ValueError("invalid_phone")
    return digits


def validate_password_bytes(value: str) -> str:
    if len(value.encode("utf-8")) > 72:  # giới hạn của bcrypt
        raise ValueError("password_too_long")
    return value


PlainText = Annotated[str, AfterValidator(clean_text)]
PhoneNumber = Annotated[str, AfterValidator(validate_phone)]
# PIN xác nhận vé tại rạp: đúng 6 chữ số ASCII (không phải mật khẩu tài khoản).
Pin = Annotated[str, StringConstraints(pattern=r"^[0-9]{6}$")]
PersonName = Annotated[str, AfterValidator(validate_person_name)]
