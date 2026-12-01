"""Realtime qua SSE: bộ phát sự kiện, quyền truy cập kênh, và các điểm phát sự kiện (RT-001..008)."""

from __future__ import annotations

import asyncio
import threading
from datetime import timedelta

import pytest
from fastapi.testclient import TestClient

from app.core.database import SessionLocal, utcnow
from app.core.realtime import Broker, TOPIC_ADMIN, broker, seats_topic
from app.modules.bookings import service as bookings_service
from app.modules.bookings.models import Booking
from app.modules.realtime.router import event_stream
from tests.conftest import API, make_client


def _run(coro):  # type: ignore[no-untyped-def]
    return asyncio.run(coro)


def test_publish_wakes_only_matching_subscribers() -> None:
    async def scenario() -> tuple[bool, bool]:
        b = Broker()
        mine = b.subscribe("seats:1")
        other = b.subscribe("seats:2")
        b.publish("seats:1")
        await asyncio.sleep(0.05)
        return mine.queue.qsize() == 1, other.queue.qsize() == 0

    assert _run(scenario()) == (True, True)


def test_signals_coalesce_into_one() -> None:
    async def scenario() -> int:
        b = Broker()
        sub = b.subscribe("t")
        for _ in range(20):
            b.publish("t")
        await asyncio.sleep(0.05)
        return sub.queue.qsize()

    assert _run(scenario()) == 1


def test_publish_from_another_thread_is_delivered() -> None:
    async def scenario() -> int:
        b = Broker()
        sub = b.subscribe("t")
        threading.Thread(target=b.publish, args=("t",)).start()
        await asyncio.wait_for(sub.queue.get(), timeout=2)
        return b.subscriber_count()

    assert _run(scenario()) == 1


def test_stream_sends_ready_then_changed_then_ping_and_cleans_up() -> None:
    async def scenario() -> tuple[list[str], int]:
        b = Broker()
        sub = b.subscribe("t")
        # dùng broker cục bộ nhưng event_stream huỷ đăng ký ở broker toàn cục -> kiểm tra bằng broker toàn cục
        gsub = broker.subscribe("t-global")
        stream = event_stream(gsub, None, heartbeat=0.05)
        out = [await stream.__anext__()]  # ready
        broker.publish("t-global")
        out.append(await stream.__anext__())  # changed
        out.append(await stream.__anext__())  # ping (hết hạn chờ)
        await stream.aclose()
        del sub
        return out, broker.subscriber_count()

    out, remaining = _run(scenario())
    assert out[0].startswith("retry: 3000") and "event: ready" in out[0]
    assert out[1] == "event: changed\ndata: {}\n\n"
    assert out[2] == ": ping\n\n"
    assert remaining == 0  # đóng kết nối thì huỷ đăng ký, không rò rỉ


def test_stream_endpoints_require_the_right_access(client: TestClient, user_client: TestClient) -> None:
    anon = make_client()
    assert anon.get(f"{API}/stream/admin").status_code == 401
    assert anon.get(f"{API}/stream/me").status_code == 401
    assert user_client.get(f"{API}/stream/admin").status_code == 403
    assert anon.get(f"{API}/stream/showtimes/99999999/seats").status_code == 404
    # đơn không phải của mình (hoặc không tồn tại) -> 404, không lộ sự tồn tại
    assert anon.get(f"{API}/stream/bookings/99999999").status_code == 404


def test_stream_booking_is_denied_to_a_stranger(client: TestClient, user_client: TestClient) -> None:
    st = client.get(f"{API}/showtimes").json()[0]
    seats = client.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    free = [s["code"] for s in seats if s["status"] == "available"][-1]
    res = user_client.post(f"{API}/bookings", json={"showtime_id": st["id"], "seat_codes": [free]})
    assert res.status_code == 201
    stranger = make_client()
    assert stranger.get(f"{API}/stream/bookings/{res.json()['id']}").status_code == 404


@pytest.fixture
def captured(monkeypatch: pytest.MonkeyPatch) -> list[tuple[str, ...]]:
    calls: list[tuple[str, ...]] = []
    monkeypatch.setattr(broker, "publish", lambda *topics: calls.append(topics))
    return calls


def _hold(client: TestClient, c: TestClient):  # type: ignore[no-untyped-def]
    st = client.get(f"{API}/showtimes").json()[1]
    seats = client.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    free = [s["code"] for s in seats if s["status"] == "available"][0]
    res = c.post(f"{API}/bookings", json={"showtime_id": st["id"], "seat_codes": [free]})
    assert res.status_code == 201, res.text
    return st, res.json()


def test_holding_cancelling_paying_publish_events(
    client: TestClient, user_client: TestClient, captured: list[tuple[str, ...]]
) -> None:
    st, booking = _hold(client, user_client)
    topics = set(captured[-1])
    assert {seats_topic(st["id"]), TOPIC_ADMIN, f"booking:{booking['id']}"} <= topics
    assert any(t.startswith("user:") for t in topics)  # danh sách vé của chủ đơn

    captured.clear()
    pay = user_client.post(f"{API}/payments", json={"booking_id": booking["id"], "method": "card"})
    assert pay.status_code in (200, 201), pay.text
    assert captured and seats_topic(st["id"]) in captured[-1]

    captured.clear()
    st2, b2 = _hold(client, user_client)
    captured.clear()
    assert user_client.post(f"{API}/bookings/{b2['id']}/cancel").status_code == 200
    assert seats_topic(st2["id"]) in captured[-1]


def test_guest_booking_does_not_publish_to_a_user_topic(
    client: TestClient, captured: list[tuple[str, ...]]
) -> None:
    _st, _b = _hold(client, make_client())
    assert not any(t.startswith("user:") for t in captured[-1])


def test_expired_holds_are_released_and_published(
    client: TestClient, user_client: TestClient, captured: list[tuple[str, ...]]
) -> None:
    st, booking = _hold(client, user_client)
    with SessionLocal() as db:
        row = db.get(Booking, booking["id"])
        row.expires_at = utcnow() - timedelta(seconds=1)
        db.commit()
    captured.clear()
    with SessionLocal() as db:  # đúng thứ làm việc của vòng quét nền
        bookings_service.expire_stale(db, utcnow())
    assert captured and seats_topic(st["id"]) in captured[-1]
    seats = client.get(f"{API}/showtimes/{st['id']}/seats").json()["seats"]
    assert all(s["status"] == "available" for s in seats if s["code"] == booking["seat_codes"][0])


# ---- Rời trang thanh toán thì nhả ghế (RT-011) ----


def _seat_status(client: TestClient, showtime_id: int, code: str) -> str:
    seats = client.get(f"{API}/showtimes/{showtime_id}/seats").json()["seats"]
    return next(s["status"] for s in seats if s["code"] == code)


def test_release_if_abandoned_frees_seat_only_for_pending(
    client: TestClient, user_client: TestClient
) -> None:
    st, booking = _hold(client, user_client)
    code = booking["seat_codes"][0]
    assert _seat_status(client, st["id"], code) == "held"
    with SessionLocal() as db:
        assert bookings_service.release_if_abandoned(db, booking["id"]) is True
        assert bookings_service.release_if_abandoned(db, booking["id"]) is False  # đã huỷ rồi
    assert _seat_status(client, st["id"], code) == "available"
    assert user_client.get(f"{API}/bookings/{booking['id']}").json()["status"] == "cancelled"


def test_paid_booking_is_never_released(client: TestClient, user_client: TestClient) -> None:
    st, booking = _hold(client, user_client)
    pay = user_client.post(f"{API}/payments", json={"booking_id": booking["id"], "method": "card"})
    assert pay.status_code == 201
    with SessionLocal() as db:
        assert bookings_service.release_if_abandoned(db, booking["id"]) is False
    assert _seat_status(client, st["id"], booking["seat_codes"][0]) == "booked"


def test_leaving_the_stream_releases_the_seat_after_the_grace_period(
    client: TestClient, user_client: TestClient
) -> None:
    from app.modules.realtime.router import schedule_release_if_left

    st, booking = _hold(client, user_client)

    async def scenario() -> None:
        sub = broker.subscribe(f"booking:{booking['id']}")
        stream = event_stream(
            sub, None, on_close=lambda: schedule_release_if_left(booking["id"], 0.1)
        )
        await stream.__anext__()  # đang mở trang thanh toán
        await stream.aclose()  # rời trang / đóng tab
        await asyncio.sleep(0.6)

    _run(scenario())
    assert _seat_status(client, st["id"], booking["seat_codes"][0]) == "available"


def test_reopening_within_the_grace_period_keeps_the_hold(
    client: TestClient, user_client: TestClient
) -> None:
    from app.modules.realtime.router import schedule_release_if_left

    st, booking = _hold(client, user_client)

    async def scenario() -> None:
        topic = f"booking:{booking['id']}"
        first = event_stream(
            broker.subscribe(topic), None, on_close=lambda: schedule_release_if_left(booking["id"], 0.3)
        )
        await first.__anext__()
        await first.aclose()
        again = event_stream(broker.subscribe(topic), None)  # tải lại trang kịp lúc
        await again.__anext__()
        await asyncio.sleep(0.8)
        await again.aclose()

    _run(scenario())
    assert _seat_status(client, st["id"], booking["seat_codes"][0]) == "held"
