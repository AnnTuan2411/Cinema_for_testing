"""Ảnh phim/combo do admin tải lên (MOV-006, CON-010, ADM-009) và admin không đặt vé (BKG-008)."""

from __future__ import annotations

import io

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from tests.conftest import API, make_client

OCTET = {"Content-Type": "application/octet-stream"}


def _img(fmt: str = "PNG", size: tuple[int, int] = (900, 500)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, (30, 120, 200)).save(buf, fmt)
    return buf.getvalue()


def _movie(admin: TestClient) -> int:
    res = admin.post(f"{API}/admin/movies", json={
        "title": "Phim Có Ảnh", "synopsis": "Nội dung phim thử", "genres": ["drama"], "duration_minutes": 90,
        "age_rating": "P", "release_date": "2020-01-01", "poster_hue": 10, "score": 5})
    assert res.status_code == 201, res.text
    return res.json()["id"]


def _combo(admin: TestClient) -> int:
    res = admin.post(f"{API}/admin/combos", json={"name": "Combo Có Ảnh", "price_vnd": 50000})
    assert res.status_code == 201, res.text
    return res.json()["id"]


# ---------- poster phim ----------
def test_admin_uploads_poster_resized_to_400x600_and_it_is_public(client: TestClient, admin_client: TestClient) -> None:
    mid = _movie(admin_client)
    assert admin_client.get(f"{API}/movies/{mid}").json()["poster_version"] == 0
    assert make_client().get(f"{API}/movies/{mid}/poster").status_code == 404  # chưa có ảnh
    res = admin_client.put(f"{API}/admin/movies/{mid}/poster", content=_img(), headers=OCTET)
    assert res.status_code == 200 and res.json()["poster_version"] == 1
    pub = make_client().get(f"{API}/movies/{mid}/poster")  # ai cũng xem được, không cần đăng nhập
    assert pub.status_code == 200 and pub.headers["content-type"] == "image/webp"
    assert "immutable" in pub.headers["cache-control"]  # URL có ?v= nên cache lâu
    out = Image.open(io.BytesIO(pub.content))
    assert out.format == "WEBP" and out.size == (400, 600)
    assert make_client().get(f"{API}/movies").json()  # danh sách vẫn nhẹ
    assert "poster_data" not in make_client().get(f"{API}/movies/{mid}").text
    assert admin_client.put(f"{API}/admin/movies/{mid}/poster", content=_img("JPEG"), headers=OCTET).json()["poster_version"] == 2
    removed = admin_client.delete(f"{API}/admin/movies/{mid}/poster")
    assert removed.status_code == 200 and removed.json()["poster_version"] == 0
    assert make_client().get(f"{API}/movies/{mid}/poster").status_code == 404
    admin_client.delete(f"{API}/admin/movies/{mid}")


def test_poster_endpoints_are_admin_only(admin_client: TestClient, user_client: TestClient) -> None:
    mid = _movie(admin_client)
    for c, code in ((user_client, 403), (make_client(), 401)):
        assert c.put(f"{API}/admin/movies/{mid}/poster", content=_img(), headers=OCTET).status_code == code
        assert c.delete(f"{API}/admin/movies/{mid}/poster").status_code == code
    admin_client.delete(f"{API}/admin/movies/{mid}")


def test_poster_rejects_bad_files_and_unknown_movie(admin_client: TestClient) -> None:
    mid = _movie(admin_client)
    svg = b'<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
    for data in (svg, b"<html></html>", _img("GIF"), b"junk", b""):
        res = admin_client.put(f"{API}/admin/movies/{mid}/poster", content=data, headers={"Content-Type": "image/png"})
        assert res.status_code == 422 and res.json()["error"]["code"] == "invalid_image"
    too_big = admin_client.put(f"{API}/admin/movies/{mid}/poster", content=b"x" * (4 * 1024 * 1024 + 10), headers=OCTET)
    assert too_big.status_code == 413 and too_big.json()["error"]["code"] == "image_too_large"
    assert admin_client.put(f"{API}/admin/movies/999999/poster", content=_img(), headers=OCTET).status_code == 404
    assert admin_client.get(f"{API}/movies/{mid}").json()["poster_version"] == 0
    admin_client.delete(f"{API}/admin/movies/{mid}")


def test_editing_movie_text_keeps_the_poster(admin_client: TestClient) -> None:
    mid = _movie(admin_client)
    admin_client.put(f"{API}/admin/movies/{mid}/poster", content=_img(), headers=OCTET)
    res = admin_client.put(f"{API}/admin/movies/{mid}", json={
        "title": "Đổi Tên", "synopsis": "Nội dung phim thử", "genres": ["comedy"], "duration_minutes": 95,
        "age_rating": "T13", "release_date": "2020-02-02", "poster_hue": 50, "score": 6})
    assert res.json()["poster_version"] == 1
    assert make_client().get(f"{API}/movies/{mid}/poster").status_code == 200
    admin_client.delete(f"{API}/admin/movies/{mid}")


# ---------- ảnh combo ----------
def test_admin_uploads_combo_image_480x360(admin_client: TestClient) -> None:
    cid = _combo(admin_client)
    res = admin_client.put(f"{API}/admin/combos/{cid}/image", content=_img(size=(300, 900)), headers=OCTET)
    assert res.status_code == 200 and res.json()["image_version"] == 1
    got = make_client().get(f"{API}/concessions/{cid}/image")
    assert got.status_code == 200 and got.headers["content-type"] == "image/webp"
    assert Image.open(io.BytesIO(got.content)).size == (480, 360)
    listed = next(c for c in make_client().get(f"{API}/concessions").json() if c["id"] == cid)
    assert listed["image_version"] == 1 and "image_data" not in str(listed)
    assert admin_client.delete(f"{API}/admin/combos/{cid}/image").json()["image_version"] == 0
    assert make_client().get(f"{API}/concessions/{cid}/image").status_code == 404
    admin_client.delete(f"{API}/admin/combos/{cid}")


def test_combo_image_is_admin_only_and_validated(admin_client: TestClient, user_client: TestClient) -> None:
    cid = _combo(admin_client)
    assert user_client.put(f"{API}/admin/combos/{cid}/image", content=_img(), headers=OCTET).status_code == 403
    assert make_client().put(f"{API}/admin/combos/{cid}/image", content=_img(), headers=OCTET).status_code == 401
    bad = admin_client.put(f"{API}/admin/combos/{cid}/image", content=b"<script>alert(1)</script>", headers=OCTET)
    assert bad.status_code == 422
    admin_client.delete(f"{API}/admin/combos/{cid}")


def test_images_need_csrf_header(admin_client: TestClient) -> None:
    mid = _movie(admin_client)
    bare = TestClient(admin_client.app, cookies=admin_client.cookies)  # không có X-Requested-With
    assert bare.put(f"{API}/admin/movies/{mid}/poster", content=_img(), headers=OCTET).status_code == 403
    admin_client.delete(f"{API}/admin/movies/{mid}")


# ---------- admin không đặt vé ----------
def test_admin_cannot_book_or_buy_combos(client: TestClient, admin_client: TestClient) -> None:
    st = client.get(f"{API}/showtimes").json()[-1]
    seats = client.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    seat = next(s for s in seats if s["status"] == "available")["code"]
    res = admin_client.post(f"{API}/bookings", json={"showtime_id": st["id"], "seat_codes": [seat]})
    assert res.status_code == 403 and res.json()["error"]["code"] == "admin_cannot_book"
    combo_id = client.get(f"{API}/concessions").json()[0]["id"]
    with_combo = admin_client.post(f"{API}/bookings", json={
        "showtime_id": st["id"], "seat_codes": [seat], "items": [{"combo_id": combo_id, "quantity": 1}]})
    assert with_combo.status_code == 403
    after = client.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    assert next(s for s in after if s["code"] == seat)["status"] == "available"  # không giữ ghế nào


@pytest.mark.parametrize("who", ["guest", "user"])
def test_guests_and_normal_users_can_still_book(client: TestClient, user_client: TestClient, who: str) -> None:
    c = make_client() if who == "guest" else user_client
    st = client.get(f"{API}/showtimes").json()[-1]
    seats = client.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    seat = [s for s in seats if s["status"] == "available"][3 if who == "guest" else 4]["code"]
    assert c.post(f"{API}/bookings", json={"showtime_id": st["id"], "seat_codes": [seat]}).status_code == 201
