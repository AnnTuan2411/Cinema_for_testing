"""Xử lý ảnh người dùng/admin tải lên (SEC-UP): xác thực ảnh thật, cắt, mã hoá lại WebP.

Không tin Content-Type/đuôi file. Mã hoá lại nên metadata và payload nhúng đều bị loại bỏ.
"""

from __future__ import annotations

import io
import warnings

from fastapi import Request
from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.errors import AppError, UnprocessableError

ALLOWED_FORMATS = {"PNG", "JPEG", "WEBP"}  # không nhận SVG, GIF, định dạng lạ
MAX_PIXELS = 25_000_000  # chống "decompression bomb"

AVATAR_SIZE = (256, 256)
POSTER_SIZE = (400, 600)  # tỉ lệ 2:3
COMBO_SIZE = (480, 360)  # tỉ lệ 4:3

AVATAR_MAX_BYTES = 2 * 1024 * 1024
ADMIN_IMAGE_MAX_BYTES = 4 * 1024 * 1024


class ImageTooLargeError(AppError):
    status_code = 413
    default_code = "image_too_large"


def process_image(raw: bytes, size: tuple[int, int]) -> bytes:
    """Trả về WebP đã cắt/đổi cỡ đúng `size`. Ảnh hỏng/sai loại → 422 `invalid_image`."""
    if not raw:
        raise UnprocessableError("invalid_image")
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(raw)) as image:
                if image.format not in ALLOWED_FORMATS:
                    raise UnprocessableError("invalid_image")
                width, height = image.size
                if width * height > MAX_PIXELS:
                    raise UnprocessableError("invalid_image")
                image.load()
                image = ImageOps.exif_transpose(image)
                has_alpha = image.mode in ("RGBA", "LA", "PA") or "transparency" in image.info
                image = image.convert("RGBA" if has_alpha else "RGB")
                image = ImageOps.fit(image, size, Image.Resampling.LANCZOS)
                out = io.BytesIO()
                image.save(out, format="WEBP", quality=85, method=4)  # không giữ metadata
                return out.getvalue()
    except UnprocessableError:
        raise
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError, Warning):
        raise UnprocessableError("invalid_image") from None


async def read_limited_body(request: Request, max_bytes: int) -> bytes:
    """Đọc thân request dạng luồng, dừng ngay khi vượt giới hạn (không nạp hết rồi mới kiểm)."""
    declared = request.headers.get("content-length")
    if declared and declared.isdigit() and int(declared) > max_bytes:
        raise ImageTooLargeError()
    chunks: list[bytes] = []
    total = 0
    async for chunk in request.stream():
        total += len(chunk)
        if total > max_bytes:
            raise ImageTooLargeError()
        chunks.append(chunk)
    return b"".join(chunks)
