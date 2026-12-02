"""Tự kiểm tra bảo mật: chống clickjacking (SEC-CJ) và XSS (SEC-XSS), CSRF."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from tests.conftest import API, CSRF, make_client

XSS_PAYLOADS = [
    "<script>alert(1)</script>",
    '"><img src=x onerror=alert(1)>',
    "<svg/onload=alert(1)>",
    "javascript:alert(1)",
]


def _assert_no_framing(res) -> None:  # type: ignore[no-untyped-def]
    assert res.headers.get("x-frame-options") == "DENY"
    csp = res.headers.get("content-security-policy", "")
    assert "frame-ancestors 'none'" in csp
    assert res.headers.get("x-content-type-options") == "nosniff"


# ---------- Chống clickjacking: MỌI loại phản hồi ----------
@pytest.mark.parametrize(
    "method,path",
    [
        ("GET", f"{API}/health"),
        ("GET", f"{API}/movies"),
        ("GET", f"{API}/does-not-exist"),  # 404 JSON
        ("GET", f"{API}/auth/me"),  # 401
        ("GET", "/"),  # SPA index.html
        ("GET", "/some/client/route"),  # SPA fallback
    ],
)
def test_every_response_forbids_framing(client: TestClient, method: str, path: str) -> None:
    _assert_no_framing(client.request(method, path))


def test_validation_error_and_csrf_rejection_forbid_framing(client: TestClient) -> None:
    bad = client.post(f"{API}/auth/login", json={"email": "x"})
    assert bad.status_code == 422
    _assert_no_framing(bad)
    no_csrf = TestClient(client.app).post(f"{API}/auth/logout")
    assert no_csrf.status_code == 403
    _assert_no_framing(no_csrf)


def test_page_csp_is_strict(client: TestClient) -> None:
    csp = client.get("/").headers["content-security-policy"]
    assert "script-src 'self'" in csp
    assert "unsafe-inline" not in csp and "unsafe-eval" not in csp
    assert "object-src 'none'" in csp


def test_swagger_docs_keep_anti_framing_and_do_not_loosen_other_paths(client: TestClient) -> None:
    docs = client.get(f"{API}/docs")
    assert docs.status_code == 200
    _assert_no_framing(docs)  # docs cũng không được nhúng khung
    assert "cdn.jsdelivr.net" in docs.headers["content-security-policy"]
    # Ngoại lệ chỉ đúng một đường dẫn: API và trang chính vẫn CSP chặt
    for path in (f"{API}/movies", f"{API}/openapi.json", "/"):
        csp = client.get(path).headers["content-security-policy"]
        assert "jsdelivr" not in csp and "unsafe-inline" not in csp


# ---------- XSS ----------
@pytest.mark.parametrize("payload", XSS_PAYLOADS)
def test_register_rejects_markup_in_name(client: TestClient, payload: str) -> None:
    res = make_client().post(f"{API}/auth/register", json={
        "email": "xss@example.com", "password": "Passw0rd-123", "full_name": payload})
    assert res.status_code == 422
    assert payload not in res.text  # lỗi không phản chiếu lại payload


def test_stored_text_is_returned_as_plain_json_not_html(admin_client: TestClient) -> None:
    payload = XSS_PAYLOADS[0]
    res = admin_client.post(f"{API}/admin/movies", json={
        "title": payload, "synopsis": XSS_PAYLOADS[1], "genres": ["drama"],
        "duration_minutes": 90, "age_rating": "P", "release_date": "2020-01-01",
        "poster_hue": 10, "score": 5})
    assert res.status_code == 201, res.text
    movie_id = res.json()["id"]
    got = admin_client.get(f"{API}/movies/{movie_id}")
    assert got.headers["content-type"].startswith("application/json")
    assert got.headers["x-content-type-options"] == "nosniff"
    assert got.json()["title"] == payload  # nguyên văn: frontend chịu trách nhiệm render text
    admin_client.delete(f"{API}/admin/movies/{movie_id}")


def test_control_and_bidi_chars_are_stripped(admin_client: TestClient) -> None:
    res = admin_client.post(f"{API}/admin/movies", json={
        "title": "A‮B\x00C", "synopsis": "Nội dung phim thử", "genres": ["drama"],
        "duration_minutes": 90, "age_rating": "P", "release_date": "2020-01-01",
        "poster_hue": 10, "score": 5})
    assert res.json()["title"] == "ABC"
    admin_client.delete(f"{API}/admin/movies/{res.json()['id']}")


def test_session_cookie_is_httponly(client: TestClient) -> None:
    res = make_client().post(f"{API}/auth/login", json={
        "email": "admin@example.com", "password": "Admin-Test-12345"})
    set_cookie = res.headers["set-cookie"].lower()
    assert "httponly" in set_cookie and "samesite=lax" in set_cookie
    assert "token" not in res.text.lower()  # token không nằm trong body


# ---------- CSRF ----------
def test_write_requests_need_custom_header_and_same_origin(client: TestClient) -> None:
    c = TestClient(client.app)
    body = {"email": "admin@example.com", "password": "Admin-Test-12345"}
    assert c.post(f"{API}/auth/login", json=body).status_code == 403
    evil = c.post(f"{API}/auth/login", json=body, headers={**CSRF, "Origin": "https://evil.example"})
    assert evil.status_code == 403
    assert c.post(f"{API}/auth/login", json=body, headers=CSRF).status_code == 200
