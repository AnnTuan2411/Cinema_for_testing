"""Luồng chính: xem suất -> giữ ghế -> tranh chấp -> thanh toán (BKG, PAY, SHW)."""

from __future__ import annotations

from datetime import timedelta

from fastapi.testclient import TestClient

from app.core.database import SessionLocal, utcnow
from app.modules.bookings.models import Booking
from tests.conftest import API, make_client


def _first_showtime(client: TestClient) -> dict:
    res = client.get(f"{API}/showtimes")
    assert res.status_code == 200
    return res.json()[0]


def _book(c: TestClient, showtime_id: int, seats: list[str]):  # type: ignore[no-untyped-def]
    return c.post(f"{API}/bookings", json={"showtime_id": showtime_id, "seat_codes": seats})


def test_guest_can_hold_without_login(client: TestClient) -> None:
    st = _first_showtime(client)
    seat = _last_free_seat(client, st["id"])
    res = _book(make_client(), st["id"], [seat])
    assert res.status_code == 201 and res.json()["is_guest"] is True


def test_seat_map_and_pricing_computed_on_server(client: TestClient, user_client: TestClient) -> None:
    st = _first_showtime(client)
    seats = client.get(f"{API}/showtimes/{st['id']}/seats").json()
    by_code = {s["code"]: s for s in seats["seats"]}
    vip = next(s for s in seats["seats"] if s["kind"] == "vip")
    std = next(s for s in seats["seats"] if s["kind"] == "standard")
    res = _book(user_client, st["id"], [std["code"], vip["code"]])
    assert res.status_code == 201, res.text
    assert res.json()["total_vnd"] == by_code[std["code"]]["price_vnd"] + vip["price_vnd"]
    assert res.json()["status"] == "pending"


def test_two_users_cannot_hold_same_seat(client: TestClient, user_client: TestClient) -> None:
    st = _first_showtime(client)
    other = _last_free_seat(client, st["id"])
    assert _book(user_client, st["id"], [other]).status_code == 201
    second = make_client()
    second.post(f"{API}/auth/register", json={
        "email": "second@example.com", "password": "Passw0rd-123", "full_name": "Trần Thị Bình"})
    clash = _book(second, st["id"], [other])
    assert clash.status_code == 409 and clash.json()["error"]["code"] == "seat_taken"
    seats = client.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    assert next(s for s in seats if s["code"] == other)["status"] == "held"


def _first_free_seat(client: TestClient, showtime_id: int) -> str:
    seats = client.get(f"{API}/showtimes/{showtime_id}/seats").json()["seats"]
    return next(s for s in seats if s["status"] == "available")["code"]


def _last_free_seat(client: TestClient, showtime_id: int) -> str:
    seats = client.get(f"{API}/showtimes/{showtime_id}/seats").json()["seats"]
    return [s for s in seats if s["status"] == "available"][-1]["code"]


def test_invalid_and_duplicate_seats_rejected(client: TestClient, user_client: TestClient) -> None:
    st = _first_showtime(client)
    assert _book(user_client, st["id"], ["Z99"]).status_code == 422
    assert _book(user_client, st["id"], ["A1", "A1"]).status_code == 422


def test_pay_then_seat_is_booked_and_cannot_repay(client: TestClient, user_client: TestClient) -> None:
    st = _first_showtime(client)
    seat = _first_free_seat(client, st["id"])
    booking = _book(user_client, st["id"], [seat]).json()
    pay = user_client.post(f"{API}/payments", json={"booking_id": booking["id"], "method": "ewallet"})
    assert pay.status_code == 201 and pay.json()["amount_vnd"] == booking["total_vnd"]
    again = user_client.post(f"{API}/payments", json={"booking_id": booking["id"], "method": "card"})
    assert again.status_code == 409 and again.json()["error"]["code"] == "already_paid"
    mine = user_client.get(f"{API}/bookings/me").json()
    assert mine[0]["status"] == "paid"
    seats = client.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    assert next(s for s in seats if s["code"] == seat)["status"] == "booked"


def test_cancel_releases_seat(client: TestClient, user_client: TestClient) -> None:
    st = _first_showtime(client)
    seat = _last_free_seat(client, st["id"])
    booking = _book(user_client, st["id"], [seat]).json()
    assert user_client.post(f"{API}/bookings/{booking['id']}/cancel").status_code == 200
    seats = client.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    assert next(s for s in seats if s["code"] == seat)["status"] == "available"
    assert _book(user_client, st["id"], [seat]).status_code == 201  # đặt lại được


def test_expired_hold_is_released_and_unpayable(client: TestClient, user_client: TestClient) -> None:
    st = _first_showtime(client)
    seat = _first_free_seat(client, st["id"])
    booking = _book(user_client, st["id"], [seat]).json()
    with SessionLocal() as db:
        row = db.get(Booking, booking["id"])
        row.expires_at = utcnow() - timedelta(minutes=1)
        db.commit()
    pay = user_client.post(f"{API}/payments", json={"booking_id": booking["id"], "method": "card"})
    assert pay.status_code == 409 and pay.json()["error"]["code"] == "booking_expired"
    seats = client.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    assert next(s for s in seats if s["code"] == seat)["status"] == "available"


def test_other_user_cannot_see_booking(client: TestClient, user_client: TestClient) -> None:
    st = _first_showtime(client)
    seat = _first_free_seat(client, st["id"])
    booking = _book(user_client, st["id"], [seat]).json()
    stranger = make_client()
    stranger.post(f"{API}/auth/register", json={
        "email": "stranger@example.com", "password": "Passw0rd-123", "full_name": "Lê Văn Cường"})
    assert stranger.get(f"{API}/bookings/{booking['id']}").status_code == 404


def test_admin_endpoints_forbidden_for_normal_user(user_client: TestClient) -> None:
    assert user_client.get(f"{API}/admin/stats").status_code == 403
    assert make_client().get(f"{API}/admin/stats").status_code == 401


def test_admin_stats_and_showtime_overlap(admin_client: TestClient, client: TestClient) -> None:
    stats = admin_client.get(f"{API}/admin/stats")
    assert stats.status_code == 200 and stats.json()["movies"] >= 6
    st = _first_showtime(client)
    clash = admin_client.post(f"{API}/admin/showtimes", json={
        "movie_id": st["movie_id"], "room_id": st["room_id"],
        "starts_at": st["starts_at"], "price_vnd": 80000})
    assert clash.status_code == 409 and clash.json()["error"]["code"] == "room_busy"
