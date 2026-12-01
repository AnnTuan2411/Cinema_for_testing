"""Mỗi hàng ghế có 15 ghế (yêu cầu chủ dự án), cả dữ liệu mẫu lẫn sơ đồ trả về từ API."""

from __future__ import annotations

from collections import Counter

from fastapi.testclient import TestClient

from app.modules.showtimes import seatmap
from app.seed import CINEMAS, SEATS_PER_ROW


def test_every_seeded_room_has_15_seats_per_row() -> None:
    assert SEATS_PER_ROW == 15
    for _name, _city, _address, rooms in CINEMAS:
        assert all(cols == 15 for _room, _rows, cols in rooms)


def test_build_seats_gives_15_per_row() -> None:
    seats = seatmap.build_seats(8, 15, 70_000)
    per_row = Counter(s.row for s in seats)
    assert len(seats) == 8 * 15 and set(per_row.values()) == {15}
    assert seats[14].code == "A15"


def test_seatmap_api_reports_15_columns(client: TestClient) -> None:
    showtimes = client.get("/api/v1/showtimes").json()
    assert showtimes, "dữ liệu mẫu phải có suất chiếu"
    data = client.get(f"/api/v1/showtimes/{showtimes[0]['id']}/seats").json()
    assert data["cols"] == 15
    assert set(Counter(s["row"] for s in data["seats"]).values()) == {15}


def test_front_rows_abc_are_5000_cheaper_and_vip_is_unchanged() -> None:
    base = 75_000
    by_code = {s.code: s for s in seatmap.build_seats(8, 15, base)}
    for code in ("A1", "B8", "C15"):
        assert by_code[code].price_vnd == base - 5_000
    for code in ("D1", "E8", "F15"):
        assert by_code[code].price_vnd == base  # D–F là giá thường
    # VIP (2 hàng cuối) tính từ giá thường như trước: 75.000 × 1,25 = 93.750 → 94.000
    for code in ("G1", "H15"):
        assert by_code[code].kind == "vip" and by_code[code].price_vnd == 94_000
    assert by_code["D1"].price_vnd - by_code["A1"].price_vnd == 5_000


def test_small_room_keeps_vip_rows_and_front_discount() -> None:
    by_code = {s.code: s for s in seatmap.build_seats(6, 15, 70_000)}
    assert by_code["A1"].price_vnd == 65_000 and by_code["C1"].price_vnd == 65_000
    assert by_code["D1"].price_vnd == 70_000
    assert by_code["E1"].kind == "vip" and by_code["F1"].kind == "vip"
