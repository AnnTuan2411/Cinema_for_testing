"""Hồ sơ cá nhân và đổi mật khẩu (PRF-001..003)."""

from __future__ import annotations

import secrets

from fastapi.testclient import TestClient

from tests.conftest import API, make_client


def _new_user() -> tuple[TestClient, str]:
    c = make_client()
    email = f"prf{secrets.token_hex(3)}@ex.vn"
    res = c.post(f"{API}/auth/register", json={
        "email": email, "password": "Passw0rd-123", "full_name": "Nguyễn Văn An"})
    assert res.status_code == 201, res.text
    return c, email


def test_profile_requires_login() -> None:
    assert make_client().get(f"{API}/profile").status_code == 401
    assert make_client().put(f"{API}/profile", json={"full_name": "Nguyễn An Bình"}).status_code == 401


def test_update_profile_normalizes_phone_and_keeps_email() -> None:
    c, email = _new_user()
    res = c.put(f"{API}/profile", json={
        "full_name": "Trần Thị Bình", "phone": "+84 912.345-678",
        "birth_date": "1995-04-12", "gender": "female"})
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["phone"] == "0912345678" and body["gender"] == "female"
    assert body["birth_date"] == "1995-04-12" and body["email"] == email
    me = c.get(f"{API}/auth/me").json()
    assert me["full_name"] == "Trần Thị Bình" and me["phone"] == "0912345678"


def test_blank_phone_clears_it_and_optional_fields_can_be_null() -> None:
    c, _ = _new_user()
    c.put(f"{API}/profile", json={"full_name": "Nguyễn An Bình", "phone": "0987654321"})
    res = c.put(f"{API}/profile", json={"full_name": "Nguyễn An Bình", "phone": "  ", "gender": None})
    assert res.status_code == 200 and res.json()["phone"] is None and res.json()["gender"] is None


def test_invalid_profile_values_rejected() -> None:
    c, _ = _new_user()
    base = {"full_name": "Nguyễn An Bình"}
    for bad in (
        {"phone": "12345"},
        {"phone": "0212345678"},  # đầu số không phải di động
        {"phone": "<script>"},
        {"birth_date": "2999-01-01"},
        {"birth_date": "1800-01-01"},
        {"gender": "robot"},
        {"full_name": "<img src=x onerror=alert(1)>"},
    ):
        res = c.put(f"{API}/profile", json={**base, **bad})
        assert res.status_code == 422, bad
        assert "onerror" not in res.text  # lỗi không phản chiếu lại payload


def test_email_cannot_be_changed_through_profile() -> None:
    c, email = _new_user()
    res = c.put(f"{API}/profile", json={"full_name": "Nguyễn An Bình", "email": "hacker@example.com"})
    assert res.status_code == 200 and res.json()["email"] == email


def test_change_password_flow() -> None:
    c, email = _new_user()
    wrong = c.put(f"{API}/profile/password", json={
        "current_password": "not-the-password", "new_password": "NewPassw0rd-456"})
    assert wrong.status_code == 422 and wrong.json()["error"]["code"] == "wrong_password"
    short = c.put(f"{API}/profile/password", json={
        "current_password": "Passw0rd-123", "new_password": "short"})
    assert short.status_code == 422
    ok = c.put(f"{API}/profile/password", json={
        "current_password": "Passw0rd-123", "new_password": "NewPassw0rd-456"})
    assert ok.status_code == 204
    other = make_client()
    assert other.post(f"{API}/auth/login", json={
        "email": email, "password": "Passw0rd-123"}).status_code == 401
    assert other.post(f"{API}/auth/login", json={
        "email": email, "password": "NewPassw0rd-456"}).status_code == 200
