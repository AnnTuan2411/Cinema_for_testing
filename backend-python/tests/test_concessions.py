"""Combo bắp nước kèm đơn vé (CON-001..008)."""

from __future__ import annotations

import secrets

from fastapi.testclient import TestClient

from app.core.database import SessionLocal
from app.modules.bookings.models import Booking
from tests.conftest import API, make_client


def _combos(client: TestClient) -> list[dict]:
    res = client.get(f"{API}/concessions")
    assert res.status_code == 200
    return res.json()


def _user() -> TestClient:
    c = make_client()
    c.post(f"{API}/auth/register", json={
        "email": f"con-{secrets.token_hex(4)}@example.com",
        "password": "Passw0rd-123", "full_name": "Phạm Văn Bắp"})
    return c


def _showtime_seat(c: TestClient, index: int) -> tuple[int, str]:
    st = c.get(f"{API}/showtimes").json()[-3]
    seats = c.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    free = [s for s in seats if s["status"] == "available" and s["kind"] == "standard"]
    return st["id"], free[index]["code"]


def test_menu_is_public_and_only_lists_active(client: TestClient, admin_client: TestClient) -> None:
    combos = _combos(make_client())
    assert len(combos) >= 5 and all(c["is_active"] for c in combos)
    hidden = admin_client.post(f"{API}/admin/combos", json={
        "name": "Combo Ẩn", "price_vnd": 50000, "is_active": False})
    assert hidden.status_code == 201
    assert hidden.json()["id"] not in [c["id"] for c in _combos(client)]
    assert hidden.json()["id"] in [c["id"] for c in admin_client.get(f"{API}/admin/combos").json()]
    admin_client.delete(f"{API}/admin/combos/{hidden.json()['id']}")


def test_booking_with_combos_priced_on_server(client: TestClient) -> None:
    c = _user()
    st, seat = _showtime_seat(c, 0)
    combo = _combos(client)[0]
    res = c.post(f"{API}/bookings", json={
        "showtime_id": st, "seat_codes": [seat],
        # giá do client gửi bị bỏ qua (schema không có trường giá)
        "items": [{"combo_id": combo["id"], "quantity": 2, "unit_price_vnd": 1}]})
    assert res.status_code == 201, res.text
    b = res.json()
    assert b["concessions_vnd"] == combo["price_vnd"] * 2
    assert b["items"] == [{"combo_id": combo["id"], "name": combo["name"],
                           "unit_price_vnd": combo["price_vnd"], "quantity": 2}]
    assert b["total_vnd"] == b["subtotal_vnd"] - b["discount_vnd"] + b["concessions_vnd"]
    paid = c.post(f"{API}/payments", json={"booking_id": b["id"], "method": "card"})
    assert paid.json()["amount_vnd"] == b["total_vnd"]  # thanh toán gồm cả combo


def test_booking_without_combos_still_valid(client: TestClient) -> None:
    c = _user()
    st, seat = _showtime_seat(c, 1)
    b = c.post(f"{API}/bookings", json={"showtime_id": st, "seat_codes": [seat]}).json()
    assert b["items"] == [] and b["concessions_vnd"] == 0 and b["total_vnd"] == b["subtotal_vnd"]


def test_unknown_hidden_and_too_many_rejected(client: TestClient, admin_client: TestClient) -> None:
    c = _user()
    st, seat = _showtime_seat(c, 2)
    base = {"showtime_id": st, "seat_codes": [seat]}
    assert c.post(f"{API}/bookings", json={**base, "items": [{"combo_id": 99999, "quantity": 1}]}).status_code == 422
    assert c.post(f"{API}/bookings", json={**base, "items": [{"combo_id": 1, "quantity": 11}]}).status_code == 422
    assert c.post(f"{API}/bookings", json={**base, "items": [{"combo_id": 1, "quantity": 0}]}).status_code == 422
    hidden = admin_client.post(f"{API}/admin/combos", json={
        "name": "Tạm Ngưng", "price_vnd": 40000, "is_active": False}).json()
    res = c.post(f"{API}/bookings", json={**base, "items": [{"combo_id": hidden["id"], "quantity": 1}]})
    assert res.status_code == 422 and res.json()["error"]["code"] == "combo_unavailable"
    admin_client.delete(f"{API}/admin/combos/{hidden['id']}")


def test_member_discount_applies_to_tickets_only(client: TestClient) -> None:
    c = _user()
    c.post(f"{API}/membership/register")
    st, seat = _showtime_seat(c, 3)
    first = c.post(f"{API}/bookings", json={"showtime_id": st, "seat_codes": [seat]}).json()
    c.post(f"{API}/payments", json={"booking_id": first["id"], "method": "card"})
    with SessionLocal() as db:  # đẩy chi tiêu lên hạng Vàng (5%)
        db.get(Booking, first["id"]).total_vnd = 3_500_000
        db.commit()
    st2, seat2 = _showtime_seat(c, 4)
    combo = _combos(client)[1]
    b = c.post(f"{API}/bookings", json={
        "showtime_id": st2, "seat_codes": [seat2],
        "items": [{"combo_id": combo["id"], "quantity": 1}]}).json()
    assert b["discount_percent"] == 5
    assert b["discount_vnd"] == b["subtotal_vnd"] * 5 // 100  # chỉ trên tiền vé
    assert b["total_vnd"] == b["subtotal_vnd"] - b["discount_vnd"] + combo["price_vnd"]


def test_order_keeps_snapshot_when_combo_changes_or_is_deleted(admin_client: TestClient) -> None:
    c = _user()
    combo = admin_client.post(f"{API}/admin/combos", json={
        "name": "Combo Tạm", "price_vnd": 60000}).json()
    st, seat = _showtime_seat(c, 5)
    b = c.post(f"{API}/bookings", json={
        "showtime_id": st, "seat_codes": [seat],
        "items": [{"combo_id": combo["id"], "quantity": 1}]}).json()
    admin_client.put(f"{API}/admin/combos/{combo['id']}", json={"name": "Đổi Tên", "price_vnd": 99000})
    assert admin_client.delete(f"{API}/admin/combos/{combo['id']}").status_code == 204
    again = c.get(f"{API}/bookings/{b['id']}").json()
    assert again["items"][0]["name"] == "Combo Tạm" and again["items"][0]["unit_price_vnd"] == 60000
    assert again["items"][0]["combo_id"] is None  # combo đã xoá, ảnh chụp vẫn còn


def test_admin_combo_crud_is_admin_only_and_validated(user_client: TestClient, admin_client: TestClient) -> None:
    assert user_client.post(f"{API}/admin/combos", json={"name": "X", "price_vnd": 50000}).status_code == 403
    assert make_client().get(f"{API}/admin/combos").status_code == 401
    assert admin_client.post(f"{API}/admin/combos", json={"name": "X", "price_vnd": 10}).status_code == 422
    payload = "<img src=x onerror=alert(1)>"
    res = admin_client.post(f"{API}/admin/combos", json={"name": payload, "price_vnd": 50000, "kind": "drink"})
    assert res.status_code == 201 and res.json()["name"] == payload  # lưu nguyên văn, FE render text
    assert admin_client.post(f"{API}/admin/combos", json={
        "name": "Y", "price_vnd": 50000, "kind": "pizza"}).status_code == 422
    admin_client.delete(f"{API}/admin/combos/{res.json()['id']}")
