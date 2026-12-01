"""Nạp dữ liệu mẫu: phim hư cấu, rạp, phòng, suất chiếu 7 ngày tới, tài khoản admin.

Chạy: python -m app.seed
"""

from __future__ import annotations

import secrets
from datetime import date, datetime, time, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import SessionLocal, init_db
from app.modules.cinemas.models import Cinema, Room
from app.modules.concessions import service as concessions_service
from app.modules.concessions.schemas import ComboIn
from app.modules.movies import service as movies_service
from app.modules.movies.schemas import MovieCreate
from app.modules.showtimes.models import Showtime
from app.modules.users import service as users_service
from app.modules.users.models import ROLE_ADMIN

VN_TZ = timezone(timedelta(hours=7))
SLOTS = [time(9, 30), time(12, 30), time(15, 30), time(18, 30), time(21, 30)]

# (title, synopsis, genres, minutes, rating, days from today, hue, score)
MOVIES: list[tuple[str, str, list[str], int, str, int, int, float]] = [
    ("Đêm Không Ngủ", "Một nhân viên trực đêm phát hiện toà nhà văn phòng cũ giấu "
     "một căn phòng không có trên bản vẽ.", ["thriller", "horror"], 108, "T16", -20, 12, 7.6),
    ("Hành Tinh Cuối", "Nhóm phi hành gia cuối cùng của Trái Đất phải chọn giữa quay về "
     "hay tiếp tục tìm ngôi nhà mới.", ["sci-fi", "drama"], 142, "T13", -35, 215, 8.4),
    ("Mùa Hoa Cải", "Hai người bạn thuở nhỏ gặp lại nhau ở vùng cao nguyên sau mười năm.",
     ["romance", "drama"], 112, "P", -9, 48, 7.9),
    ("Tốc Độ Ngầm", "Tay đua bị cấm thi đấu nhận lời chạy một đêm cuối cùng trong "
     "đường hầm bỏ hoang của thành phố.", ["action", "thriller"], 124, "T16", -14, 355, 7.2),
    ("Biển Xanh Mơ", "Chú cá nhỏ lạc khỏi rạn san hô và cùng một chú rùa già đi tìm đường về.",
     ["animation", "comedy"], 96, "P", -5, 185, 8.1),
    ("Ba Ngày Ở Phố Cổ", "Một đạo diễn tài liệu vô tình quay được chuyện cười ra nước mắt "
     "của cả một con ngõ.", ["comedy", "drama"], 104, "T13", -27, 30, 7.7),
    ("Dấu Vết Mất Tích", "Thám tử về hưu nhận lại hồ sơ vụ án mà ông đã đóng từ ba mươi năm trước.",
     ["thriller", "drama"], 131, "T18", 12, 275, 0.0),
    ("Thành Phố Phát Sáng", "Khi điện lưới sụp đổ, một cộng đồng nhỏ học cách thắp sáng "
     "cả thành phố bằng những điều giản dị.", ["sci-fi", "action"], 118, "T13", 24, 95, 0.0),
]

# (tên rạp, thành phố, địa chỉ, [(tên phòng, hàng, cột)])
SEATS_PER_ROW = 15  # mọi phòng: mỗi hàng 15 ghế (theo yêu cầu chủ dự án)

CINEMAS: list[tuple[str, str, str, list[tuple[str, int, int]]]] = [
    ("CineBook Sài Gòn", "TP. Hồ Chí Minh", "12 Nguyễn Huệ, Quận 1",
     [("Phòng 1", 8, SEATS_PER_ROW), ("Phòng 2", 6, SEATS_PER_ROW)]),
    ("CineBook Hà Nội", "Hà Nội", "45 Tràng Tiền, Hoàn Kiếm",
     [("Phòng 1", 8, SEATS_PER_ROW), ("Phòng 2", 6, SEATS_PER_ROW)]),
]


def seed_admin(db: Session) -> None:
    settings = get_settings()
    if users_service.find_by_email(db, settings.admin_email):
        return
    password = settings.admin_password or secrets.token_urlsafe(12)
    users_service.create_user(
        db,
        email=settings.admin_email,
        full_name="Quản trị viên",
        password=password,
        role=ROLE_ADMIN,
    )
    if not settings.admin_password:
        print(f"[seed] Admin: {settings.admin_email} / {password}  (chỉ hiển thị một lần)", flush=True)


def seed_catalog(db: Session) -> None:
    if movies_service.count_movies(db) > 0:
        return
    today = date.today()
    movies = [
        movies_service.create_movie(
            db,
            MovieCreate(
                title=title, synopsis=synopsis, genres=genres, duration_minutes=minutes,
                age_rating=rating, release_date=today + timedelta(days=offset),  # type: ignore[arg-type]
                poster_hue=hue, score=score,
            ),
        )
        for title, synopsis, genres, minutes, rating, offset, hue, score in MOVIES
    ]
    now_showing = [m for m in movies if m.release_date <= today]

    rooms: list[Room] = []
    for name, city, address, room_defs in CINEMAS:
        cinema = Cinema(name=name, city=city, address=address)
        cinema.rooms = [Room(name=n, seat_rows=r, seat_cols=c) for n, r, c in room_defs]
        db.add(cinema)
        rooms.extend(cinema.rooms)
    db.commit()

    for day in range(7):
        for room_index, room in enumerate(rooms):
            for slot_index, slot in enumerate(SLOTS):
                movie = now_showing[(day * 3 + room_index * 2 + slot_index) % len(now_showing)]
                starts = datetime.combine(today + timedelta(days=day), slot, tzinfo=VN_TZ)
                price = 70_000 + 5_000 * ((slot_index + room_index) % 4)
                db.add(Showtime(movie_id=movie.id, room_id=room.id, starts_at=starts,
                                price_vnd=price))
    db.commit()


# (tên, mô tả, giá, loại, màu)
COMBOS: list[tuple[str, str, int, str, int]] = [
    ("Combo Solo", "1 bắp vừa + 1 nước ngọt vừa", 79_000, "combo", 28),
    ("Combo Đôi", "1 bắp lớn + 2 nước ngọt vừa", 129_000, "combo", 18),
    ("Combo Gia Đình", "2 bắp lớn + 4 nước ngọt vừa", 219_000, "combo", 8),
    ("Bắp Phô Mai", "Bắp rang vị phô mai, cỡ vừa", 55_000, "popcorn", 45),
    ("Bắp Caramel", "Bắp rang caramel, cỡ vừa", 59_000, "popcorn", 32),
    ("Nước Ngọt Lớn", "Nước ngọt cỡ lớn, tự chọn vị", 35_000, "drink", 200),
]


def seed_concessions(db: Session) -> None:
    if concessions_service.count_combos(db) > 0:
        return
    for order, (name, description, price, kind, hue) in enumerate(COMBOS):
        concessions_service.create_combo(
            db,
            ComboIn(name=name, description=description, price_vnd=price, kind=kind,  # type: ignore[arg-type]
                    hue=hue, sort_order=order),
        )


def seed_all() -> None:
    init_db()
    with SessionLocal() as db:
        seed_admin(db)
        seed_catalog(db)
        seed_concessions(db)


if __name__ == "__main__":
    seed_all()
    print("[seed] Xong.")
