"""Ảnh đại diện: dùng bộ xử lý ảnh chung (`core/images.py`), cỡ 256×256."""

from __future__ import annotations

from app.core.images import AVATAR_MAX_BYTES, AVATAR_SIZE, process_image

MAX_BYTES = AVATAR_MAX_BYTES


def process_avatar(raw: bytes) -> bytes:
    return process_image(raw, AVATAR_SIZE)
