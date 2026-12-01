from __future__ import annotations

import secrets
from datetime import datetime, timedelta

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import utcnow
from app.core.errors import (
    ConflictError,
    ForbiddenError,
    NotFoundError,
    TooManyAttemptsError,
    UnprocessableError,
)
from app.core.realtime import (
    TOPIC_ADMIN,
    booking_topic,
    broker,
    seats_topic,
    user_topic,
)
from app.core.security import hash_password, verify_password
from app.modules.auth.actor import Actor
from app.modules.bookings import repository
from app.modules.bookings.models import (
    STATUS_CANCELLED,
    STATUS_EXPIRED,
    STATUS_PAID,
    STATUS_PENDING,
    Booking,
    BookingItem,
    BookingSeat,
)
from app.modules.bookings.schemas import (
    BookingIn,
    BookingItemOut,
    BookingOut,
    GuestDetails,
    LookupIn,
)
from app.modules.concessions import service as concessions_service
from app.modules.memberships import service as memberships_service
from app.modules.showtimes import seatmap
from app.modules.showtimes import service as showtimes_service
from app.modules.users import service as users_service
from app.modules.users.models import ROLE_USER, User

_TICKET_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # bỏ ký tự dễ nhầm (0/O, 1/I)
MAX_PIN_FAILURES = 5


def to_out(booking: Booking) -> BookingOut:
    return BookingOut(
        id=booking.id,
        status=booking.status,  # type: ignore[arg-type]
        total_vnd=booking.total_vnd,
        subtotal_vnd=booking.subtotal_vnd or booking.total_vnd,  # đơn cũ chưa có cột này
        discount_percent=booking.discount_percent,
        discount_vnd=booking.discount_vnd,
        concessions_vnd=booking.concessions_vnd,
        items=[
            BookingItemOut(
                combo_id=i.combo_id, name=i.name, unit_price_vnd=i.unit_price_vnd, quantity=i.quantity
            )
            for i in booking.items
        ],
        ticket_code=booking.ticket_code,
        seat_codes=sorted((s.seat_code for s in booking.seats), key=_seat_sort_key),
        expires_at=booking.expires_at,
        created_at=booking.created_at,
        is_guest=booking.is_guest,
        checked_in_at=booking.checked_in_at,
        showtime=showtimes_service.to_out(booking.showtime),
    )


def _seat_sort_key(code: str) -> tuple[str, int]:
    return code[0], int(code[1:])


def _new_ticket_code(db: Session) -> str:
    while True:
        code = "".join(secrets.choice(_TICKET_ALPHABET) for _ in range(10))
        if not repository.ticket_code_exists(db, code):
            return code


def notify(booking: Booking) -> None:
    """Báo realtime: ghế của suất, trang admin, chính đơn đó và danh sách vé của chủ đơn."""
    topics = [seats_topic(booking.showtime_id), TOPIC_ADMIN, booking_topic(booking.id)]
    if not booking.is_guest:
        topics.append(user_topic(booking.user_id))
    broker.publish(*topics)


def expire_stale(db: Session, now: datetime) -> None:
    """Hết hạn giữ ghế (nhả ghế) và báo realtime cho các đơn vừa hết hạn."""
    for booking_id, showtime_id, user_id in repository.expire_stale(db, now):
        broker.publish(
            seats_topic(showtime_id), TOPIC_ADMIN, booking_topic(booking_id), user_topic(user_id)
        )


def seat_statuses(db: Session, showtime_id: int) -> dict[str, str]:
    """code -> 'held' | 'booked' cho các ghế đang bị chiếm."""
    expire_stale(db, utcnow())
    statuses: dict[str, str] = {}
    for code, booking_status in repository.seat_rows_for_showtime(db, showtime_id):
        statuses[code] = "booked" if booking_status == STATUS_PAID else "held"
    return statuses


def _member_discount_percent(db: Session, actor: Actor) -> int:
    """MEM-004/005/009: chỉ người dùng thường đã có thẻ mới được giảm, theo hạng tại thời điểm này."""
    if actor.user is None or actor.user.role != ROLE_USER:
        return 0
    if memberships_service.get_card(db, actor.user.id) is None:
        return 0
    return memberships_service.discount_percent(repository.paid_spend(db, actor.user.id))


def paid_spend(db: Session, user_id: int) -> int:
    return repository.paid_spend(db, user_id)


def create_booking(db: Session, actor: Actor, data: BookingIn) -> Booking:
    """Đặt/giữ ghế cho người đăng nhập hoặc khách (GST-002)."""
    if actor.user is not None and actor.user.role != ROLE_USER:
        # BKG-008/CON-009: quản trị viên/nhân viên không đặt vé, nên cũng không mua combo
        raise ForbiddenError("admin_cannot_book")
    now = utcnow()
    showtime = showtimes_service.get_showtime(db, data.showtime_id)
    if showtime.starts_at <= now:
        raise ConflictError("showtime_started")

    codes = list(dict.fromkeys(data.seat_codes))
    if len(codes) != len(data.seat_codes):
        raise UnprocessableError("invalid_seat")
    room = showtime.room
    catalog = {
        s.code: s for s in seatmap.build_seats(room.seat_rows, room.seat_cols, showtime.price_vnd)
    }
    if any(code not in catalog for code in codes):
        raise UnprocessableError("invalid_seat")

    expire_stale(db, now)
    taken = {code for code, _ in repository.seat_rows_for_showtime(db, showtime.id)}
    if taken.intersection(codes):
        raise ConflictError("seat_taken")

    owner = actor.user or users_service.get_guest_user(db)
    subtotal = sum(catalog[c].price_vnd for c in codes)  # giá tính ở server
    percent = _member_discount_percent(db, actor)
    discount = subtotal * percent // 100  # CON-004/MEM-010: chỉ giảm tiền vé
    priced = concessions_service.price_items(db, [(i.combo_id, i.quantity) for i in data.items])
    concessions = sum(p.unit_price_vnd * p.quantity for p in priced)
    hold = timedelta(minutes=get_settings().seat_hold_minutes)
    booking = Booking(
        user_id=owner.id,
        is_guest=actor.user is None,
        showtime_id=showtime.id,
        status=STATUS_PENDING,
        subtotal_vnd=subtotal,
        discount_percent=percent,
        discount_vnd=discount,
        concessions_vnd=concessions,
        total_vnd=subtotal - discount + concessions,
        items=[
            BookingItem(
                combo_id=p.combo_id, name=p.name, unit_price_vnd=p.unit_price_vnd, quantity=p.quantity
            )
            for p in priced
        ],
        ticket_code=_new_ticket_code(db),
        expires_at=now + hold,
        seats=[
            BookingSeat(
                showtime_id=showtime.id, seat_code=c, lock_key=c, price_vnd=catalog[c].price_vnd
            )
            for c in codes
        ],
    )
    try:
        repository.add(db, booking)
        notify(booking)
        return booking
    except IntegrityError:  # hai người cùng giành một ghế: ràng buộc duy nhất thắng
        db.rollback()
        raise ConflictError("seat_taken") from None


def _is_owner(actor: Actor, booking: Booking) -> bool:
    if actor.user is not None and not booking.is_guest and booking.user_id == actor.user.id:
        return True
    return booking.is_guest and booking.id in actor.guest_booking_ids


def get_owned(db: Session, actor: Actor, booking_id: int) -> Booking:
    expire_stale(db, utcnow())
    booking = repository.get(db, booking_id)
    if booking is None or not _is_owner(actor, booking):
        raise NotFoundError("booking_not_found")
    return booking


def list_mine(db: Session, user: User) -> list[Booking]:
    expire_stale(db, utcnow())
    return repository.list_for_user(db, user.id)


def cancel(db: Session, actor: Actor, booking_id: int) -> Booking:
    booking = get_owned(db, actor, booking_id)
    if booking.status != STATUS_PENDING:
        raise ConflictError("booking_not_cancellable")
    booking.status = STATUS_CANCELLED
    repository.release_seats(db, booking)
    repository.commit(db)
    db.refresh(booking)
    notify(booking)
    return booking


def mark_paid(
    db: Session, actor: Actor, booking_id: int, guest: GuestDetails | None = None
) -> Booking:
    """Dùng bởi module payments: kiểm tra đơn còn thanh toán được rồi chuyển sang paid.

    Đơn của khách bắt buộc kèm email + PIN (GST-004); PIN được băm (GST-005).
    """
    booking = get_owned(db, actor, booking_id)
    if booking.status == STATUS_PAID:
        raise ConflictError("already_paid")
    if booking.status == STATUS_EXPIRED:
        raise ConflictError("booking_expired")
    if booking.status != STATUS_PENDING:
        raise ConflictError("booking_not_payable")
    if booking.is_guest:
        if guest is None:
            raise UnprocessableError("guest_details_required")
        booking.guest_email = users_service.normalize_email(guest.email)
        booking.pin_hash = hash_password(guest.pin)
        booking.pin_failures = 0
    booking.status = STATUS_PAID
    return booking


def release_if_abandoned(db: Session, booking_id: int) -> bool:
    """Người dùng rời trang thanh toán mà chưa trả tiền: huỷ đơn đang giữ ghế và nhả ghế ngay.

    Chỉ tác động đơn `pending`; đơn đã trả/đã huỷ/đã hết hạn giữ nguyên. Gọi từ kênh realtime
    (không có Actor: quyền đã được kiểm tra lúc mở kênh).
    """
    booking = repository.get(db, booking_id)
    if booking is None or booking.status != STATUS_PENDING:
        return False
    booking.status = STATUS_CANCELLED
    repository.release_seats(db, booking)
    repository.commit(db)
    notify(booking)
    return True


def lookup_guest_ticket(db: Session, data: LookupIn) -> Booking:
    """GST-006/007: tra cứu vé khách bằng mã vé + email + PIN; sai thì cùng một lỗi chung."""
    booking = repository.get_by_ticket_code(db, data.ticket_code.strip().upper())
    email = users_service.normalize_email(data.email)
    if (
        booking is None
        or not booking.is_guest
        or booking.status != STATUS_PAID
        or booking.guest_email != email
    ):
        raise NotFoundError("ticket_not_found")
    if booking.pin_failures >= MAX_PIN_FAILURES:
        raise TooManyAttemptsError("ticket_locked")
    if not verify_password(data.pin, booking.pin_hash):
        booking.pin_failures += 1
        repository.commit(db)
        raise NotFoundError("ticket_not_found")
    if booking.pin_failures:
        booking.pin_failures = 0
        repository.commit(db)
    return booking


def find_for_checkin(
    db: Session, *, ticket_code: str | None, email: str | None, pin: str | None
) -> list[Booking]:
    """GST-008: nhân viên tìm vé theo mã vé HOẶC email (+ PIN với vé của khách)."""
    if ticket_code:
        found = repository.get_by_ticket_code(db, ticket_code.strip().upper())
        candidates = [found] if found is not None else []
    elif email:
        candidates = repository.list_paid_guest_by_email(db, users_service.normalize_email(email))
    else:
        raise UnprocessableError("validation_error")

    result: list[Booking] = []
    for booking in candidates:
        if booking.status != STATUS_PAID:
            continue
        if booking.is_guest and not (pin and verify_password(pin, booking.pin_hash)):
            continue
        result.append(booking)
    if not result:
        raise NotFoundError("ticket_not_found")
    return result


def check_in(db: Session, booking_id: int) -> Booking:
    """GST-009: đánh dấu đã vào rạp, chỉ một lần."""
    expire_stale(db, utcnow())
    booking = repository.get(db, booking_id)
    if booking is None:
        raise NotFoundError("booking_not_found")
    if booking.status != STATUS_PAID:
        raise ConflictError("ticket_not_paid")
    if booking.checked_in_at is not None:
        raise ConflictError("already_checked_in")
    booking.checked_in_at = utcnow()
    repository.commit(db)
    notify(booking)
    return booking


def list_all(db: Session) -> list[Booking]:
    expire_stale(db, utcnow())
    return repository.list_all(db)


def sales_summary(db: Session) -> dict[str, int]:
    paid_orders, revenue = repository.count_paid(db)
    return {
        "paid_orders": paid_orders,
        "tickets_sold": repository.count_tickets_paid(db),
        "revenue_vnd": revenue,
    }


def sales_by_day(db: Session, days: int = 14) -> list[dict[str, int | str]]:
    """Doanh thu và số vé mỗi ngày (giờ Việt Nam) trong `days` ngày gần nhất, ngày trống = 0."""
    today = utcnow().astimezone(showtimes_service.VN_TZ).date()
    first = today - timedelta(days=days - 1)
    since = datetime(first.year, first.month, first.day, tzinfo=showtimes_service.VN_TZ)
    buckets = {first + timedelta(days=i): [0, 0] for i in range(days)}
    for booking in repository.list_paid_since(db, since):
        bucket = buckets.get(booking.created_at.astimezone(showtimes_service.VN_TZ).date())
        if bucket is not None:
            bucket[0] += booking.total_vnd
            bucket[1] += len(booking.seats)
    return [
        {"date": day.isoformat(), "revenue_vnd": revenue, "tickets": tickets}
        for day, (revenue, tickets) in buckets.items()
    ]


def top_movies(db: Session, limit: int = 5) -> list[dict[str, int | str]]:
    """Phim bán nhiều vé nhất (mọi thời gian), chỉ tính đơn đã thanh toán."""
    totals: dict[int, dict[str, int | str]] = {}
    for booking in repository.list_paid_since(db, None):
        movie_id = booking.showtime.movie_id
        row = totals.setdefault(
            movie_id,
            {"movie_id": movie_id, "title": booking.showtime.movie.title, "tickets": 0,
             "revenue_vnd": 0},
        )
        row["tickets"] = int(row["tickets"]) + len(booking.seats)
        row["revenue_vnd"] = int(row["revenue_vnd"]) + booking.total_vnd
    ranked = sorted(totals.values(), key=lambda r: (-int(r["tickets"]), str(r["title"])))
    return ranked[:limit]


def showtime_has_bookings(db: Session, showtime_id: int) -> bool:
    return repository.has_for_showtime(db, showtime_id)
