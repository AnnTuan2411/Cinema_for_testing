"""Độ dài & định dạng ô nhập (chốt 2026-12-02): email/mật khẩu/họ tên 8–20; nội dung/mô tả 8–200."""

from __future__ import annotations

import pytest
from pydantic import ValidationError

from app.core.types import validate_person_name
from app.modules.auth.schemas import RegisterIn
from app.modules.concessions.schemas import ComboIn
from app.modules.users.schemas import PasswordChange

OK = {"email": "abc@ex.vn", "password": "Passw0rd-123", "full_name": "Nguyễn Văn An"}


def test_name_is_trimmed_and_inner_spaces_collapsed() -> None:
    assert validate_person_name("   Nguyễn    Văn \t An  ") == "Nguyễn Văn An"


@pytest.mark.parametrize(
    "name",
    ["", "        ", "Nguyễn Văn An 2", "Nguyễn_Văn_An", "Nguyễn Văn An.", "Nguyễn Văn <An>", "An - - Bình"],
)
def test_name_rejects_blank_digits_and_special_characters(name: str) -> None:
    with pytest.raises(ValueError):
        validate_person_name(name)


def test_name_allows_apostrophe_and_hyphen_with_letters() -> None:
    assert validate_person_name("Anne-Marie O'Neil") == "Anne-Marie O'Neil"


@pytest.mark.parametrize("name", ["An Bình", "Nguyễn Văn An Bình Minh Phúc"])  # 7 và 29 ký tự
def test_name_length_is_8_to_20(name: str) -> None:
    with pytest.raises(ValueError):
        validate_person_name(name)


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("email", "a@b.vn"),  # 6
        ("email", "nguoidung1234@example.com"),  # 25
        ("password", "Short-1"),  # 7
        ("password", "Passw0rd-Passw0rd-1234"),  # 22
    ],
)
def test_register_rejects_out_of_range_lengths(field: str, value: str) -> None:
    with pytest.raises(ValidationError):
        RegisterIn(**{**OK, field: value})


def test_register_accepts_boundaries() -> None:
    assert RegisterIn(**{**OK, "email": "a@bcd.vn"}).email == "a@bcd.vn"  # 8
    assert RegisterIn(**{**OK, "password": "a" * 20}).password == "a" * 20


def test_new_password_is_8_to_20() -> None:
    PasswordChange(current_password="x", new_password="a" * 8)
    for bad in ("a" * 7, "a" * 21):
        with pytest.raises(ValidationError):
            PasswordChange(current_password="x", new_password=bad)


def test_description_is_optional_but_8_to_200_when_given() -> None:
    base = {"name": "Combo", "price_vnd": 50_000}
    assert ComboIn(**base).description == ""
    assert ComboIn(**base, description="a" * 200).description == "a" * 200
    for bad in ("ngắn", "a" * 201):
        with pytest.raises(ValidationError):
            ComboIn(**base, description=bad)
