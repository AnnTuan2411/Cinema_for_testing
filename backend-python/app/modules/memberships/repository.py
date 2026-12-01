from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.memberships.models import MembershipCard


def get_by_user(db: Session, user_id: int) -> MembershipCard | None:
    return db.scalar(select(MembershipCard).where(MembershipCard.user_id == user_id))


def card_number_exists(db: Session, number: str) -> bool:
    return db.scalar(select(MembershipCard.id).where(MembershipCard.card_number == number)) is not None


def add(db: Session, card: MembershipCard) -> MembershipCard:
    db.add(card)
    db.commit()
    return card
