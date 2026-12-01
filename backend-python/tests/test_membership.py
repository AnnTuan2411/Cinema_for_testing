"""Thẻ thành viên: hạng, hạn mức, giảm giá (MEM-001..008)."""

from __future__ import annotations

import secrets

import pytest
from fastapi.testclient import TestClient

from app.core.database import SessionLocal
from app.modules.bookings.models import Booking
from app.modules.memberships import tiers
from tests.conftest import API, make_client


# ---------- hạn mức (thuần) ----------
@pytest.mark.parametrize(
    "spend,key,percent",
    [
        (0, "bronze", 0),
        (999_999, "bronze", 0),
        (1_000_000, "silver", 3),
        (2_999_999, "silver", 3),
        (3_000_000, "gold", 5),
        (7_999_999, "gold", 5),
        (8_000_000, "diamond", 8),
        (50_000_000, "diamond", 8),
    ],
)
def test_tier_thresholds(spend: int, key: str, percent: int) -> None:
    tier = tiers.tier_for_spend(spend)
    assert (tier.key, tier.discount_percent) == (key, percent)


def test_progress_to_next_tier() -> None:
    bronze = tiers.TIERS[0]
    assert tiers.progress_percent(500_000, bronze, tiers.next_tier(bronze)) == 50
    diamond = tiers.TIERS[-1]
    assert tiers.next_tier(diamond) is None
    assert tiers.progress_percent(9_000_000, diamond, None) == 100


# ---------- API ----------
def _member() -> TestClient:
    c = make_client()
    res = c.post(f"{API}/auth/register", json={
        "email": f"mem-{secrets.token_hex(4)}@example.com",
        "password": "Passw0rd-123", "full_name": "Lê Thị Hoa"})
    assert res.status_code == 201
    return c


def _free_seat(c: TestClient, showtime_id: int, index: int = 0) -> str:
    seats = c.get(f"{API}/showtimes/{showtime_id}/seats").json()["seats"]
    return [s for s in seats if s["status"] == "available" and s["kind"] == "standard"][index]["code"]


def _book(c: TestClient, index: int = 0) -> dict:
    st = c.get(f"{API}/showtimes").json()[-2]
    res = c.post(f"{API}/bookings", json={
        "showtime_id": st["id"], "seat_codes": [_free_seat(c, st["id"], index)]})
    assert res.status_code == 201, res.text
    return res.json()


def test_membership_requires_login() -> None:
    assert make_client().get(f"{API}/membership").status_code == 401
    assert make_client().post(f"{API}/membership/register").status_code == 401


def test_status_before_and_after_registration() -> None:
    c = _member()
    before = c.get(f"{API}/membership").json()
    assert before["registered"] is False and before["tier"] is None
    assert before["discount_percent"] == 0 and len(before["tiers"]) == 4
    res = c.post(f"{API}/membership/register")
    assert res.status_code == 201
    card = res.json()
    assert card["registered"] and card["tier"] == "bronze" and card["card_number"].startswith("CB")
    assert len(card["card_number"]) == 12
    assert card["next_tier"] == "silver" and card["remaining_vnd"] == 1_000_000
    again = c.post(f"{API}/membership/register")
    assert again.status_code == 409 and again.json()["error"]["code"] == "already_member"


def test_two_users_get_different_cards() -> None:
    a, b = _member(), _member()
    na = a.post(f"{API}/membership/register").json()["card_number"]
    nb = b.post(f"{API}/membership/register").json()["card_number"]
    assert na != nb


def test_no_discount_without_card_and_for_guests(client: TestClient) -> None:
    c = _member()  # chưa đăng ký thẻ
    booking = _book(c, 0)
    assert booking["discount_percent"] == 0 and booking["total_vnd"] == booking["subtotal_vnd"]
    guest = _book(make_client(), 1)
    assert guest["discount_percent"] == 0


def test_bronze_member_has_no_discount_then_silver_gets_three_percent() -> None:
    c = _member()
    c.post(f"{API}/membership/register")
    first = _book(c, 2)
    assert first["discount_percent"] == 0
    # nâng chi tiêu đã thanh toán lên 1,2 triệu bằng cách chỉnh trực tiếp một đơn đã thanh toán
    assert c.post(f"{API}/payments", json={"booking_id": first["id"], "method": "card"}).status_code == 201
    with SessionLocal() as db:
        row = db.get(Booking, first["id"])
        row.total_vnd = 1_200_000
        db.commit()
    status = c.get(f"{API}/membership").json()
    assert status["tier"] == "silver" and status["discount_percent"] == 3
    assert status["lifetime_spend_vnd"] == 1_200_000 and status["next_tier"] == "gold"

    second = _book(c, 3)
    assert second["discount_percent"] == 3
    assert second["discount_vnd"] == second["subtotal_vnd"] * 3 // 100
    assert second["total_vnd"] == second["subtotal_vnd"] - second["discount_vnd"]
    paid = c.post(f"{API}/payments", json={"booking_id": second["id"], "method": "ewallet"})
    assert paid.json()["amount_vnd"] == second["total_vnd"]  # số tiền thanh toán là giá sau giảm


def test_unpaid_bookings_do_not_count_as_spend() -> None:
    c = _member()
    c.post(f"{API}/membership/register")
    _book(c, 4)  # chỉ giữ ghế, chưa thanh toán
    assert c.get(f"{API}/membership").json()["lifetime_spend_vnd"] == 0
