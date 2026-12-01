"""Bộ phát sự kiện trong tiến trình cho Server-Sent Events (SSE).

Chỉ phát *tín hiệu* "có thay đổi" theo chủ đề (topic), không kèm dữ liệu: client nhận tín hiệu rồi
tự tải lại dữ liệu qua API thường (đã có kiểm tra quyền) nên không thể rò rỉ dữ liệu qua kênh này.
Phù hợp một tiến trình (trang web dùng cá nhân); nhiều tiến trình cần Redis pub/sub.
"""

from __future__ import annotations

import asyncio
import threading
from collections import defaultdict

TOPIC_ADMIN = "admin"


def seats_topic(showtime_id: int) -> str:
    return f"seats:{showtime_id}"


def booking_topic(booking_id: int) -> str:
    return f"booking:{booking_id}"


def user_topic(user_id: int) -> str:
    return f"user:{user_id}"


class Subscription:
    """Một người nghe: hàng đợi 1 phần tử (nhiều tín hiệu dồn lại thành một)."""

    def __init__(self, topics: tuple[str, ...], loop: asyncio.AbstractEventLoop) -> None:
        self.topics = topics
        self.loop = loop
        self.queue: asyncio.Queue[None] = asyncio.Queue(maxsize=1)

    def signal(self) -> None:
        try:
            self.queue.put_nowait(None)
        except asyncio.QueueFull:
            pass  # đã có tín hiệu đang chờ, gộp lại


class Broker:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._subs: dict[str, set[Subscription]] = defaultdict(set)

    def subscribe(self, *topics: str) -> Subscription:
        sub = Subscription(topics, asyncio.get_running_loop())
        with self._lock:
            for topic in topics:
                self._subs[topic].add(sub)
        return sub

    def unsubscribe(self, sub: Subscription) -> None:
        with self._lock:
            for topic in sub.topics:
                self._subs[topic].discard(sub)
                if not self._subs[topic]:
                    del self._subs[topic]

    def publish(self, *topics: str) -> None:
        """An toàn khi gọi từ luồng khác (service chạy trong threadpool của FastAPI)."""
        with self._lock:
            targets = {sub for topic in topics for sub in self._subs.get(topic, ())}
        for sub in targets:
            try:
                sub.loop.call_soon_threadsafe(sub.signal)
            except RuntimeError:  # vòng lặp đã đóng (đang tắt máy chủ)
                pass

    def has_subscribers(self, topic: str) -> bool:
        with self._lock:
            return bool(self._subs.get(topic))

    def subscriber_count(self) -> int:
        with self._lock:
            return len({s for subs in self._subs.values() for s in subs})


broker = Broker()
