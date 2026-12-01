"""Nghiệp vụ thẻ thành viên. Không import module bookings (bookings mới gọi sang đây)."""

from __future__ import annotations

import secrets

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.errors import ConflictError, ForbiddenError
from app.modules.memberships import repository, tiers
from app.modules.memberships.models import MembershipCard
from app.modules.memberships.schemas import MembershipOut, TierOut
from app.modules.users.models import ROLE_USER, User


def get_card(db: Session, user_id: int) -> MembershipCard | None:
    return repository.get_by_user(db, user_id)


def _new_card_number(db: Session) -> str:
    while True:
        number = "CB" + "".join(secrets.choice("0123456789") for _ in range(10))
        if not repository.card_number_exists(db, number):
            return number


def is_eligible(user: User) -> bool:
    """MEM-009: chỉ người dùng thường; quản trị viên/nhân viên không có thẻ."""
    return user.role == ROLE_USER


def register(db: Session, user: User) -> MembershipCard:
    """MEM-001/002/009: mỗi tài khoản người dùng một thẻ."""
    if not is_eligible(user):
        raise ForbiddenError("membership_not_available")
    if repository.get_by_user(db, user.id):
        raise ConflictError("already_member")
    try:
        return repository.add(db, MembershipCard(user_id=user.id, card_number=_new_card_number(db)))
    except IntegrityError:  # đăng ký đồng thời: ràng buộc duy nhất thắng
        db.rollback()
        raise ConflictError("already_member") from None


def discount_percent(spend_vnd: int) -> int:
    """MEM-004: % giảm theo hạng hiện tại. Gọi khi đã có thẻ."""
    return tiers.tier_for_spend(spend_vnd).discount_percent


def build_status(card: MembershipCard | None, spend_vnd: int, eligible: bool = True) -> MembershipOut:
    tier = tiers.tier_for_spend(spend_vnd)
    upcoming = tiers.next_tier(tier)
    registered = card is not None and eligible
    return MembershipOut(
        eligible=eligible,
        registered=registered,
        card_number=card.card_number if registered and card else None,
        registered_at=card.created_at if registered and card else None,
        tier=tier.key if registered else None,  # type: ignore[arg-type]
        discount_percent=tier.discount_percent if registered else 0,
        lifetime_spend_vnd=spend_vnd,
        next_tier=upcoming.key if upcoming else None,  # type: ignore[arg-type]
        next_threshold_vnd=upcoming.threshold_vnd if upcoming else None,
        remaining_vnd=max(0, upcoming.threshold_vnd - spend_vnd) if upcoming else None,
        progress_percent=tiers.progress_percent(spend_vnd, tier, upcoming),
        tiers=[TierOut(key=t.key, threshold_vnd=t.threshold_vnd, discount_percent=t.discount_percent)  # type: ignore[arg-type]
               for t in tiers.TIERS],
    )
