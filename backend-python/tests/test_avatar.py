"""Ảnh đại diện (PRF-006..008, SEC-UP)."""

from __future__ import annotations

import io
import secrets

from fastapi.testclient import TestClient
from PIL import Image

from tests.conftest import API, make_client

OCTET = {"Content-Type": "application/octet-stream"}


def _user() -> TestClient:
    c = make_client()
    c.post(f"{API}/auth/register", json={
        "email": f"av-{secrets.token_hex(4)}@example.com",
        "password": "Passw0rd-123", "full_name": "Đỗ Thị Ảnh"})
    return c


def _image(fmt: str, size: tuple[int, int] = (600, 400), mode: str = "RGB") -> bytes:
    buf = io.BytesIO()
    Image.new(mode, size, (200, 80, 40) if mode == "RGB" else (200, 80, 40, 128)).save(buf, fmt)
    return buf.getvalue()


def test_upload_reencodes_to_square_webp_256() -> None:
    c = _user()
    assert c.get(f"{API}/auth/me").json()["avatar_version"] == 0
    res = c.put(f"{API}/profile/avatar", content=_image("PNG"), headers=OCTET)
    assert res.status_code == 200, res.text
    assert res.json()["avatar_version"] == 1
    got = c.get(f"{API}/profile/avatar")
    assert got.status_code == 200
    assert got.headers["content-type"] == "image/webp"
    assert got.headers["x-content-type-options"] == "nosniff"
    out = Image.open(io.BytesIO(got.content))
    assert out.format == "WEBP" and out.size == (256, 256)  # cắt vuông + đổi cỡ
    assert c.put(f"{API}/profile/avatar", content=_image("JPEG"), headers=OCTET).json()["avatar_version"] == 2


def test_accepts_jpeg_webp_and_transparent_png() -> None:
    c = _user()
    for data in (_image("JPEG"), _image("WEBP"), _image("PNG", mode="RGBA")):
        assert c.put(f"{API}/profile/avatar", content=data, headers=OCTET).status_code == 200


def test_metadata_is_stripped() -> None:
    c = _user()
    buf = io.BytesIO()
    img = Image.new("RGB", (300, 300), (10, 20, 30))
    exif = Image.Exif()
    exif[0x010E] = "SECRET-DESCRIPTION-GPS"
    img.save(buf, "JPEG", exif=exif)
    assert b"SECRET-DESCRIPTION-GPS" in buf.getvalue()
    c.put(f"{API}/profile/avatar", content=buf.getvalue(), headers=OCTET)
    assert b"SECRET-DESCRIPTION-GPS" not in c.get(f"{API}/profile/avatar").content


def test_rejects_svg_html_gif_and_garbage_even_with_image_content_type() -> None:
    c = _user()
    svg = b'<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script></svg>'
    gif = _image("GIF")
    for data in (svg, b"<html><script>alert(1)</script></html>", gif, b"not an image", b""):
        res = c.put(f"{API}/profile/avatar", content=data, headers={"Content-Type": "image/png"})
        assert res.status_code == 422 and res.json()["error"]["code"] == "invalid_image", data[:20]
    assert c.get(f"{API}/auth/me").json()["avatar_version"] == 0  # không có gì được lưu


def test_png_with_script_payload_is_neutralised() -> None:
    c = _user()
    data = _image("PNG") + b"<script>alert(1)</script>"  # dữ liệu thừa sau ảnh
    assert c.put(f"{API}/profile/avatar", content=data, headers=OCTET).status_code == 200
    assert b"<script>" not in c.get(f"{API}/profile/avatar").content


def test_too_large_is_rejected_with_413() -> None:
    c = _user()
    res = c.put(f"{API}/profile/avatar", content=b"\x89PNG" + b"0" * (2 * 1024 * 1024 + 10), headers=OCTET)
    assert res.status_code == 413 and res.json()["error"]["code"] == "image_too_large"


def test_huge_pixel_dimensions_rejected() -> None:
    c = _user()
    buf = io.BytesIO()
    Image.new("1", (9000, 9000)).save(buf, "PNG")  # ~81 triệu điểm ảnh, file nhỏ
    assert len(buf.getvalue()) < 2 * 1024 * 1024
    res = c.put(f"{API}/profile/avatar", content=buf.getvalue(), headers=OCTET)
    assert res.status_code == 422


def test_delete_and_auth_rules() -> None:
    c = _user()
    c.put(f"{API}/profile/avatar", content=_image("PNG"), headers=OCTET)
    res = c.delete(f"{API}/profile/avatar")
    assert res.status_code == 200 and res.json()["avatar_version"] == 0
    assert c.get(f"{API}/profile/avatar").status_code == 404
    anon = make_client()
    assert anon.get(f"{API}/profile/avatar").status_code == 401
    assert anon.put(f"{API}/profile/avatar", content=_image("PNG"), headers=OCTET).status_code == 401


def test_avatar_bytes_never_leak_in_json_responses() -> None:
    c = _user()
    c.put(f"{API}/profile/avatar", content=_image("PNG"), headers=OCTET)
    assert "avatar_data" not in c.get(f"{API}/auth/me").text
