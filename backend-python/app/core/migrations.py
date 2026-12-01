"""Migration tối giản cho SQLite (không dùng Alembic): chỉ thêm cột còn thiếu, không xoá dữ liệu."""

from __future__ import annotations

from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine

# bảng -> [(tên cột, định nghĩa SQL)]
ADDED_COLUMNS: dict[str, list[tuple[str, str]]] = {
    "movies": [
        ("poster_data", "BLOB"),
        ("poster_version", "INTEGER NOT NULL DEFAULT 0"),
    ],
    "combos": [
        ("image_data", "BLOB"),
        ("image_version", "INTEGER NOT NULL DEFAULT 0"),
    ],
    "users": [
        ("phone", "VARCHAR(15)"),
        ("birth_date", "DATE"),
        ("gender", "VARCHAR(10)"),
        ("avatar_data", "BLOB"),
        ("avatar_version", "INTEGER NOT NULL DEFAULT 0"),
    ],
    "bookings": [
        ("concessions_vnd", "INTEGER NOT NULL DEFAULT 0"),
        ("subtotal_vnd", "INTEGER NOT NULL DEFAULT 0"),
        ("discount_percent", "INTEGER NOT NULL DEFAULT 0"),
        ("discount_vnd", "INTEGER NOT NULL DEFAULT 0"),
        ("is_guest", "BOOLEAN NOT NULL DEFAULT 0"),
        ("guest_email", "VARCHAR(254)"),
        ("pin_hash", "VARCHAR(128)"),
        ("pin_failures", "INTEGER NOT NULL DEFAULT 0"),
        ("checked_in_at", "DATETIME"),
    ],
}


SEATS_PER_ROW = 15  # đồng bộ `seed.SEATS_PER_ROW`; xem requirement/phim-va-rap/cinemas.md


def apply_migrations(engine: Engine) -> None:
    inspector = inspect(engine)
    with engine.begin() as conn:
        for table, columns in ADDED_COLUMNS.items():
            if not inspector.has_table(table):
                continue
            existing = {c["name"] for c in inspector.get_columns(table)}
            for name, ddl in columns:
                if name not in existing:
                    conn.execute(text(f'ALTER TABLE "{table}" ADD COLUMN "{name}" {ddl}'))
        # Mỗi hàng 15 ghế: nâng các phòng cũ lên 15. Mã ghế tính động nên vé đã đặt (cột ≤ 12) không đổi.
        if inspector.has_table("rooms"):
            conn.execute(
                text('UPDATE "rooms" SET seat_cols = :n WHERE seat_cols <> :n'),
                {"n": SEATS_PER_ROW},
            )
