"""Thiết lập môi trường test TRƯỚC khi import app (config được cache)."""

from __future__ import annotations

import os
import tempfile
from collections.abc import Iterator
from pathlib import Path

_TMP = Path(tempfile.mkdtemp(prefix="cinebook-test-"))
(_TMP / "dist").mkdir()
(_TMP / "dist" / "index.html").write_text("<!doctype html><title>t</title>", encoding="utf-8")

os.environ["DATABASE_URL"] = f"sqlite:///{(_TMP / 'test.db').as_posix()}"
os.environ["SECRET_KEY"] = "test-secret-key-test-secret-key-test-secret"
os.environ["ADMIN_EMAIL"] = "admin@example.com"
os.environ["ADMIN_PASSWORD"] = "Admin-Test-12345"
os.environ["FRONTEND_DIST"] = str(_TMP / "dist")
os.environ["AUTO_SEED"] = "true"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

CSRF = {"X-Requested-With": "XMLHttpRequest"}
API = "/api/v1"


@pytest.fixture(scope="session", autouse=True)
def client() -> Iterator[TestClient]:
    with TestClient(app, headers=CSRF) as c:
        yield c


def make_client() -> TestClient:
    return TestClient(app, headers=CSRF)


@pytest.fixture
def user_client(client: TestClient) -> Iterator[TestClient]:
    """Client đăng nhập bằng user mới, tách cookie jar riêng."""
    import secrets

    c = make_client()
    email = f"user-{secrets.token_hex(4)}@example.com"
    res = c.post(f"{API}/auth/register", json={
        "email": email, "password": "Passw0rd-123", "full_name": "Nguyễn Văn An"})
    assert res.status_code == 201, res.text
    return c


@pytest.fixture
def admin_client(client: TestClient) -> TestClient:
    c = make_client()
    res = c.post(f"{API}/auth/login", json={
        "email": "admin@example.com", "password": "Admin-Test-12345"})
    assert res.status_code == 200, res.text
    return c
