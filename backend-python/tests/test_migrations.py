"""Migration thêm cột cho DB SQLite cũ (tạo trước khi có guest checkout) không mất dữ liệu."""

from __future__ import annotations

from sqlalchemy import create_engine, inspect, text

from app.core.migrations import apply_migrations


def test_adds_missing_booking_columns_and_keeps_rows(tmp_path) -> None:  # type: ignore[no-untyped-def]
    engine = create_engine(f"sqlite:///{(tmp_path / 'old.db').as_posix()}")
    with engine.begin() as conn:
        conn.execute(text("CREATE TABLE bookings (id INTEGER PRIMARY KEY, ticket_code VARCHAR(12))"))
        conn.execute(text("INSERT INTO bookings (ticket_code) VALUES ('ABC123XYZ9')"))
    apply_migrations(engine)
    apply_migrations(engine)  # chạy lại không lỗi (idempotent)
    cols = {c["name"] for c in inspect(engine).get_columns("bookings")}
    assert {"is_guest", "guest_email", "pin_hash", "pin_failures", "checked_in_at"} <= cols
    with engine.connect() as conn:
        row = conn.execute(text("SELECT ticket_code, is_guest, pin_failures FROM bookings")).one()
    assert tuple(row) == ("ABC123XYZ9", 0, 0)


def test_rooms_are_upgraded_to_15_seats_per_row_and_idempotent(tmp_path) -> None:  # type: ignore[no-untyped-def]
    engine = create_engine(f"sqlite:///{(tmp_path / 'rooms.db').as_posix()}")
    with engine.begin() as conn:
        conn.execute(text("CREATE TABLE rooms (id INTEGER PRIMARY KEY, seat_rows INTEGER, seat_cols INTEGER)"))
        conn.execute(text("INSERT INTO rooms (seat_rows, seat_cols) VALUES (8, 12), (6, 10), (6, 15)"))
    apply_migrations(engine)
    apply_migrations(engine)
    with engine.connect() as conn:
        rows = conn.execute(text("SELECT seat_rows, seat_cols FROM rooms ORDER BY id")).all()
    assert [tuple(r) for r in rows] == [(8, 15), (6, 15), (6, 15)]  # số hàng giữ nguyên
