"""Kiểu dữ liệu dùng chung: văn bản thuần đã làm sạch (SEC-XSS-005)."""

from __future__ import annotations

import re
import unicodedata
from typing import Annotated

from pydantic import AfterValidator, EmailStr, StringConstraints

_CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f​-‏ -‮⁦-⁩]")
_NAME_CHARS = re.compile(r"^[^\W\d_]|['\- ]")  # chữ cái Unicode, nháy đơn, gạch nối, khoảng trắng
_LETTER = re.compile(r"[^\W\d_]")
_SPACES = re.compile(r"\s+")

# Độ dài chốt với chủ dự án (2026-12-02): ô ngắn (email, mật khẩu, họ tên) 8–20; ô nội dung/mô tả 8–200.
SHORT_MIN, SHORT_MAX = 8, 20
TEXT_MIN, TEXT_MAX = 8, 200


def clean_text(value: str) -> str:
    """Chuẩn hoá NFC, bỏ ký tự điều khiển/ẩn. KHÔNG bỏ `<`: dữ liệu luôn được render dạng text."""
    return _CONTROL_CHARS.sub("", unicodedata.normalize("NFC", value)).strip()


def validate_person_name(value: str) -> str:
    """Họ tên: bỏ khoảng trắng thừa, chỉ chữ cái/khoảng trắng/'/-, mỗi phần có chữ cái, 8–20 ký tự."""
    value = _SPACES.sub(" ", clean_text(value)).strip()
    if not value:
        raise ValueError("invalid_name")
    if not all(_NAME_CHARS.match(ch) for ch in value):
        raise ValueError("invalid_name")
    if not all(_LETTER.search(part) for part in value.split(" ")):
        raise ValueError("invalid_name")
    if not SHORT_MIN <= len(value) <= SHORT_MAX:
        raise ValueError("invalid_length")
    return value


def validate_email_length(value: str) -> str:
    if not SHORT_MIN <= len(value) <= SHORT_MAX:
        raise ValueError("invalid_length")
    return value


def validate_content(value: str) -> str:
    """Nội dung/mô tả: sau khi làm sạch phải dài 8–200 ký tự."""
    value = clean_text(value)
    if not TEXT_MIN <= len(value) <= TEXT_MAX:
        raise ValueError("invalid_length")
    return value


def validate_optional_content(value: str) -> str:
    """Như `validate_content` nhưng cho phép để trống (mô tả không bắt buộc)."""
    value = clean_text(value)
    return value if not value else validate_content(value)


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
Content = Annotated[str, AfterValidator(validate_content)]
OptionalContent = Annotated[str, AfterValidator(validate_optional_content)]
LengthLimitedEmail = Annotated[EmailStr, AfterValidator(validate_email_length)]
