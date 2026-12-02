from __future__ import annotations

from fastapi.testclient import TestClient

from tests.conftest import API, make_client


def test_register_login_me_logout() -> None:
    c = make_client()
    body = {"email": "Flow@example.com", "password": "Passw0rd-123", "full_name": "Phạm Thị Dung"}
    res = c.post(f"{API}/auth/register", json=body)
    assert res.status_code == 201 and res.json()["email"] == "flow@example.com"
    assert c.get(f"{API}/auth/me").json()["full_name"] == "Phạm Thị Dung"
    assert c.post(f"{API}/auth/logout").status_code == 204
    assert c.get(f"{API}/auth/me").status_code == 401
    assert c.post(f"{API}/auth/login", json={
        "email": "flow@example.com", "password": body["password"]}).status_code == 200


def test_duplicate_email_and_bad_password(client: TestClient) -> None:
    body = {"email": "dup@example.com", "password": "Passw0rd-123", "full_name": "Hoàng Minh"}
    assert make_client().post(f"{API}/auth/register", json=body).status_code == 201
    dup = make_client().post(f"{API}/auth/register", json=body)
    assert dup.status_code == 409 and dup.json()["error"]["code"] == "email_taken"
    bad = make_client().post(f"{API}/auth/login", json={
        "email": "dup@example.com", "password": "wrong-password"})
    nouser = make_client().post(f"{API}/auth/login", json={
        "email": "nobody@example.com", "password": "wrong-password"})
    assert bad.status_code == nouser.status_code == 401
    assert bad.json() == nouser.json()  # không lộ email có tồn tại


def test_weak_inputs_rejected(client: TestClient) -> None:
    short = make_client().post(f"{API}/auth/register", json={
        "email": "s@example.com", "password": "short", "full_name": "Nguyễn An Bình"})
    assert short.status_code == 422
    long_pw = make_client().post(f"{API}/auth/register", json={
        "email": "l@example.com", "password": "é" * 40, "full_name": "Nguyễn An Bình"})
    assert long_pw.status_code == 422  # > 72 byte
