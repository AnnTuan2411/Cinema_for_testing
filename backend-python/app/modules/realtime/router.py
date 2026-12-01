"""Kênh thời gian thực (SSE). Mỗi kênh kiểm tra quyền lúc mở; sự kiện chỉ là tín hiệu, không chứa dữ liệu."""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator, Callable

from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse

from app.core.config import get_settings
from app.core.database import SessionLocal
from app.core.realtime import (
    TOPIC_ADMIN,
    Subscription,
    booking_topic,
    broker,
    seats_topic,
    user_topic,
)
from app.modules.auth.deps import CurrentActor, CurrentUser, DbSession, require_admin
from app.modules.bookings import service as bookings_service
from app.modules.showtimes import service as showtimes_service

router = APIRouter(prefix="/stream", tags=["realtime"])

HEARTBEAT_SECONDS = 20
SSE_HEADERS = {"Cache-Control": "no-store", "X-Accel-Buffering": "no"}


async def event_stream(
    sub: Subscription,
    request: Request | None = None,
    heartbeat: float = HEARTBEAT_SECONDS,
    on_close: Callable[[], None] | None = None,
) -> AsyncIterator[str]:
    """Phát `event: changed` mỗi khi có thay đổi; gửi dòng chú thích định kỳ để giữ kết nối."""
    try:
        # `ready` được gửi mỗi lần (nối lại) để client tải lại dữ liệu có thể đã lỡ trong lúc mất kết nối
        yield "retry: 3000\nevent: ready\ndata: {}\n\n"
        while True:
            if request is not None and await request.is_disconnected():
                return
            try:
                await asyncio.wait_for(sub.queue.get(), timeout=heartbeat)
                yield "event: changed\ndata: {}\n\n"
            except TimeoutError:
                yield ": ping\n\n"
    finally:
        broker.unsubscribe(sub)
        if on_close is not None:
            on_close()


def _response(
    sub: Subscription, request: Request, on_close: Callable[[], None] | None = None
) -> StreamingResponse:
    return StreamingResponse(
        event_stream(sub, request, on_close=on_close),
        media_type="text/event-stream",
        headers=SSE_HEADERS,
    )


_background: set[asyncio.Task[None]] = set()  # giữ tham chiếu để tác vụ nền không bị thu gom


def _release_abandoned_sync(booking_id: int) -> None:
    with SessionLocal() as db:
        bookings_service.release_if_abandoned(db, booking_id)


def schedule_release_if_left(booking_id: int, grace: float) -> asyncio.TimerHandle:
    """Sau `grace` giây, nếu không còn ai mở kênh của đơn này thì nhả ghế (nếu đơn còn pending).

    Mở lại trang trong thời gian chờ (tải lại, StrictMode, mạng chập chờn) thì không bị nhả.
    """
    loop = asyncio.get_running_loop()

    def check() -> None:
        if broker.has_subscribers(booking_topic(booking_id)):
            return
        task = loop.create_task(asyncio.to_thread(_release_abandoned_sync, booking_id))
        _background.add(task)
        task.add_done_callback(_background.discard)

    return loop.call_later(grace, check)


@router.get("/showtimes/{showtime_id}/seats")
async def stream_seats(showtime_id: int, request: Request, db: DbSession) -> StreamingResponse:
    showtimes_service.get_showtime(db, showtime_id)  # 404 nếu suất không tồn tại
    db.close()  # không giữ kết nối DB trong suốt phiên stream
    return _response(broker.subscribe(seats_topic(showtime_id)), request)


@router.get("/admin", dependencies=[Depends(require_admin)])
async def stream_admin(request: Request, db: DbSession) -> StreamingResponse:
    db.close()
    return _response(broker.subscribe(TOPIC_ADMIN), request)


@router.get("/me")
async def stream_me(user: CurrentUser, request: Request, db: DbSession) -> StreamingResponse:
    db.close()
    return _response(broker.subscribe(user_topic(user.id)), request)


@router.get("/bookings/{booking_id}")
async def stream_booking(
    booking_id: int, actor: CurrentActor, request: Request, db: DbSession
) -> StreamingResponse:
    booking = bookings_service.get_owned(db, actor, booking_id)  # chỉ chủ đơn (user hoặc khách có cookie)
    pending = booking.status == "pending"
    db.close()
    grace = get_settings().hold_release_grace_seconds
    return _response(
        broker.subscribe(booking_topic(booking_id)),
        request,
        # Rời trang thanh toán (đổi trang, đóng tab) mà chưa trả tiền → nhả ghế sau thời gian chờ ngắn
        on_close=(lambda: schedule_release_if_left(booking_id, grace)) if pending else None,
    )
