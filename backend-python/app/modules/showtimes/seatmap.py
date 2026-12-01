"""Quy tắc sơ đồ ghế thuần (không DB): mã ghế, loại ghế, giá."""

from __future__ import annotations

from dataclasses import dataclass

VIP_MULTIPLIER = 1.25
VIP_ROW_COUNT = 2
FRONT_ROW_COUNT = 3  # 3 hàng đầu (A, B, C) rẻ hơn ghế thường
FRONT_ROW_DISCOUNT_VND = 5_000


@dataclass(frozen=True)
class SeatDef:
    code: str
    row: int
    col: int
    kind: str
    price_vnd: int


def row_label(row_index: int) -> str:
    return chr(ord("A") + row_index)


def seat_kind(row_index: int, rows: int) -> str:
    return "vip" if rows >= 4 and row_index >= rows - VIP_ROW_COUNT else "standard"


def seat_price(base_price: int, kind: str, row_index: int = FRONT_ROW_COUNT) -> int:
    """Giá một ghế. `base_price` là giá ghế thường (hàng D trở đi) của suất chiếu.

    VIP luôn tính từ `base_price` như cũ; hàng A–C (không phải VIP) rẻ hơn 5.000đ.
    """
    if kind == "vip":
        return int(round(base_price * VIP_MULTIPLIER / 1000) * 1000)
    if row_index < FRONT_ROW_COUNT:
        return max(0, base_price - FRONT_ROW_DISCOUNT_VND)
    return base_price


def build_seats(rows: int, cols: int, base_price: int) -> list[SeatDef]:
    seats: list[SeatDef] = []
    for r in range(rows):
        kind = seat_kind(r, rows)
        price = seat_price(base_price, kind, r)
        for c in range(1, cols + 1):
            seats.append(SeatDef(f"{row_label(r)}{c}", r, c, kind, price))
    return seats
