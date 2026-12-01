"""Admin xem danh sách người dùng (chỉ đọc) và thẻ thành viên chỉ cho user (ADM-007, MEM-009)."""

from __future__ import annotations

import secrets

from fastapi.testclient import TestClient

from tests.conftest import API, make_client


def _user_with_profile() -> tuple[TestClient, str]:
    c = make_client()
    email = f"adm-{secrets.token_hex(4)}@example.com"
    c.post(f"{API}/auth/register", json={
        "email": email, "password": "Passw0rd-123", "full_name": "Vũ Thị Danh Sách"})
    c.put(f"{API}/profile", json={
        "full_name": "Vũ Thị Danh Sách", "phone": "0987654321",
        "birth_date": "1999-09-09", "gender": "female"})
    return c, email


def test_admin_lists_users_with_profile_fields_but_no_secrets(admin_client: TestClient) -> None:
    _, email = _user_with_profile()
    res = admin_client.get(f"{API}/admin/users")
    assert res.status_code == 200
    rows = res.json()
    row = next(r for r in rows if r["email"] == email)
    assert (row["full_name"], row["phone"], row["birth_date"], row["gender"], row["role"]) == (
        "Vũ Thị Danh Sách", "0987654321", "1999-09-09", "female", "user")
    text = res.text.lower()
    for secret in ("password", "hash", "avatar_data", "$2b$"):
        assert secret not in text
    assert all(r["email"] != "guest@guest.invalid" for r in rows)  # không lộ tài khoản hệ thống
    assert any(r["role"] == "admin" for r in rows)


def test_search_filters_by_name_email_phone(admin_client: TestClient) -> None:
    _, email = _user_with_profile()
    for q in ("Danh Sách", email, "0987654321"):
        got = admin_client.get(f"{API}/admin/users", params={"q": q}).json()
        assert email in [r["email"] for r in got], q
    assert admin_client.get(f"{API}/admin/users", params={"q": "khong-ton-tai-xyz"}).json() == []
    # ký tự đặc biệt LIKE được escape, không khớp mọi dòng
    assert admin_client.get(f"{API}/admin/users", params={"q": "%"}).json() == []


def test_users_endpoint_is_admin_only_and_read_only(user_client: TestClient, admin_client: TestClient) -> None:
    assert user_client.get(f"{API}/admin/users").status_code == 403
    assert make_client().get(f"{API}/admin/users").status_code == 401
    some_id = admin_client.get(f"{API}/admin/users").json()[0]["id"]
    for method, path in (
        ("put", f"/admin/users/{some_id}"),
        ("patch", f"/admin/users/{some_id}"),
        ("delete", f"/admin/users/{some_id}"),
        ("post", f"/admin/users/{some_id}/lock"),
        ("post", "/admin/users"),
    ):
        res = admin_client.request(method.upper(), f"{API}{path}", json={})
        assert res.status_code in (404, 405), (method, path, res.status_code)  # không tồn tại


def test_admin_cannot_register_membership_or_get_discount(admin_client: TestClient) -> None:
    status = admin_client.get(f"{API}/membership").json()
    assert status["eligible"] is False and status["registered"] is False
    res = admin_client.post(f"{API}/membership/register")
    assert res.status_code == 403 and res.json()["error"]["code"] == "membership_not_available"
    assert admin_client.get(f"{API}/membership").json()["registered"] is False


def test_normal_user_is_eligible(user_client: TestClient) -> None:
    assert user_client.get(f"{API}/membership").json()["eligible"] is True
    assert user_client.post(f"{API}/membership/register").status_code == 201
