"""Mua vé không đăng nhập: giữ ghế, PIN, tra cứu, xác nhận tại rạp (GST-001..010)."""

from __future__ import annotations

from fastapi.testclient import TestClient

from tests.conftest import API, make_client

PIN = "482915"
EMAIL = "Khach.Le@Example.com"


def _showtime(client: TestClient) -> dict:
    return client.get(f"{API}/showtimes").json()[-1]


def _free_seat(client: TestClient, showtime_id: int, index: int = 0) -> str:
    seats = client.get(f"{API}/showtimes/{showtime_id}/seats").json()["seats"]
    return [s for s in seats if s["status"] == "available"][index]["code"]


def _guest_booking(client: TestClient, guest: TestClient, index: int = 0) -> dict:
    st = _showtime(client)
    res = guest.post(
        f"{API}/bookings",
        json={"showtime_id": st["id"], "seat_codes": [_free_seat(client, st["id"], index)]},
    )
    assert res.status_code == 201, res.text
    return res.json()


def _pay(guest: TestClient, booking_id: int, **extra):  # type: ignore[no-untyped-def]
    return guest.post(
        f"{API}/payments", json={"booking_id": booking_id, "method": "ewallet", **extra}
    )


def test_guest_cookie_is_httponly_and_scoped(client: TestClient) -> None:
    guest = make_client()
    st = _showtime(client)
    res = guest.post(
        f"{API}/bookings",
        json={"showtime_id": st["id"], "seat_codes": [_free_seat(client, st["id"])]},
    )
    cookie = res.headers["set-cookie"].lower()
    assert "cinema_guest=" in cookie and "httponly" in cookie and "samesite=lax" in cookie
    booking = res.json()
    assert guest.get(f"{API}/bookings/{booking['id']}").status_code == 200
    stranger = make_client()  # trình duyệt khác, không có cookie
    assert stranger.get(f"{API}/bookings/{booking['id']}").status_code == 404
    assert _pay(stranger, booking["id"], email=EMAIL, pin=PIN).status_code == 404
    assert stranger.post(f"{API}/bookings/{booking['id']}/cancel").status_code == 404


def test_guest_payment_requires_email_and_pin(client: TestClient) -> None:
    guest = make_client()
    booking = _guest_booking(client, guest)
    missing = _pay(guest, booking["id"])
    assert missing.status_code == 422 and missing.json()["error"]["code"] == "guest_details_required"
    assert _pay(guest, booking["id"], email=EMAIL, pin="12ab56").status_code == 422
    assert _pay(guest, booking["id"], email=EMAIL, pin="123").status_code == 422
    ok = _pay(guest, booking["id"], email=EMAIL, pin=PIN)
    assert ok.status_code == 201
    assert PIN not in ok.text  # PIN không bị phản hồi lại
    assert guest.get(f"{API}/bookings/{booking['id']}").json()["status"] == "paid"


def test_lookup_ok_and_generic_failures(client: TestClient) -> None:
    guest = make_client()
    booking = _guest_booking(client, guest, 1)
    _pay(guest, booking["id"], email=EMAIL, pin=PIN)
    anon = make_client()
    body = {"ticket_code": booking["ticket_code"], "email": EMAIL.lower(), "pin": PIN}
    found = anon.post(f"{API}/bookings/lookup", json=body)
    assert found.status_code == 200 and found.json()["id"] == booking["id"]

    wrong_pin = anon.post(f"{API}/bookings/lookup", json={**body, "pin": "000000"})
    wrong_mail = anon.post(f"{API}/bookings/lookup", json={**body, "email": "x@example.com"})
    wrong_code = anon.post(f"{API}/bookings/lookup", json={**body, "ticket_code": "ZZZZZZZZZZ"})
    assert wrong_pin.status_code == wrong_mail.status_code == wrong_code.status_code == 404
    assert wrong_pin.json() == wrong_mail.json() == wrong_code.json()  # không lộ gì


def test_lookup_locks_after_five_wrong_pins(client: TestClient) -> None:
    guest = make_client()
    booking = _guest_booking(client, guest, 2)
    _pay(guest, booking["id"], email=EMAIL, pin=PIN)
    anon = make_client()
    body = {"ticket_code": booking["ticket_code"], "email": EMAIL}
    for _ in range(5):
        assert anon.post(f"{API}/bookings/lookup", json={**body, "pin": "111111"}).status_code == 404
    locked = anon.post(f"{API}/bookings/lookup", json={**body, "pin": PIN})
    assert locked.status_code == 429 and locked.json()["error"]["code"] == "ticket_locked"


def test_unpaid_guest_booking_cannot_be_looked_up(client: TestClient) -> None:
    guest = make_client()
    booking = _guest_booking(client, guest, 3)
    res = make_client().post(
        f"{API}/bookings/lookup",
        json={"ticket_code": booking["ticket_code"], "email": EMAIL, "pin": PIN},
    )
    assert res.status_code == 404


def test_admin_verify_and_check_in_once(client: TestClient, admin_client: TestClient) -> None:
    guest = make_client()
    booking = _guest_booking(client, guest, 4)
    _pay(guest, booking["id"], email=EMAIL, pin=PIN)

    # PIN sai / thiếu => không tìm thấy
    bad = admin_client.post(
        f"{API}/admin/tickets/verify", json={"ticket_code": booking["ticket_code"], "pin": "000000"}
    )
    assert bad.status_code == 404
    no_pin = admin_client.post(
        f"{API}/admin/tickets/verify", json={"ticket_code": booking["ticket_code"]}
    )
    assert no_pin.status_code == 404

    by_code = admin_client.post(
        f"{API}/admin/tickets/verify", json={"ticket_code": booking["ticket_code"], "pin": PIN}
    )
    assert by_code.status_code == 200 and by_code.json()[0]["user_email"] == EMAIL.lower()
    by_email = admin_client.post(f"{API}/admin/tickets/verify", json={"email": EMAIL, "pin": PIN})
    assert by_email.status_code == 200
    assert booking["id"] in [b["id"] for b in by_email.json()]

    first = admin_client.post(f"{API}/admin/tickets/{booking['id']}/check-in")
    assert first.status_code == 200 and first.json()["checked_in_at"] is not None
    second = admin_client.post(f"{API}/admin/tickets/{booking['id']}/check-in")
    assert second.status_code == 409 and second.json()["error"]["code"] == "already_checked_in"


def test_check_in_rejects_unpaid_and_non_admin(
    client: TestClient, admin_client: TestClient, user_client: TestClient
) -> None:
    guest = make_client()
    booking = _guest_booking(client, guest, 5)
    unpaid = admin_client.post(f"{API}/admin/tickets/{booking['id']}/check-in")
    assert unpaid.status_code == 409 and unpaid.json()["error"]["code"] == "ticket_not_paid"
    assert user_client.post(f"{API}/admin/tickets/{booking['id']}/check-in").status_code == 403
    anonymous = guest.post(f"{API}/admin/tickets/verify", json={"email": EMAIL, "pin": PIN})
    assert anonymous.status_code == 401  # khách không đăng nhập không phải admin


def test_admin_stats_include_chart_data(client: TestClient, admin_client: TestClient) -> None:
    guest = make_client()
    booking = _guest_booking(client, guest, 7)
    _pay(guest, booking["id"], email=EMAIL, pin=PIN)
    stats = admin_client.get(f"{API}/admin/stats").json()
    days = stats["revenue_by_day"]
    assert len(days) == 14 and days[0]["date"] < days[-1]["date"]  # đủ 14 ngày, tăng dần
    assert days[-1]["revenue_vnd"] >= booking["total_vnd"]  # đơn vừa thanh toán nằm ở hôm nay
    assert sum(d["tickets"] for d in days) <= stats["tickets_sold"]
    top = stats["top_movies"]
    assert 1 <= len(top) <= 5
    assert [m["tickets"] for m in top] == sorted((m["tickets"] for m in top), reverse=True)


def test_logged_in_user_pays_without_pin(client: TestClient, user_client: TestClient) -> None:
    st = _showtime(client)
    seat = _free_seat(client, st["id"], 6)
    booking = user_client.post(
        f"{API}/bookings", json={"showtime_id": st["id"], "seat_codes": [seat]}
    ).json()
    assert booking["is_guest"] is False
    assert _pay(user_client, booking["id"]).status_code == 201
