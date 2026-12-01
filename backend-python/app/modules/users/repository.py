from __future__ import annotations

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.modules.users.models import ROLE_GUEST, User


def get_by_id(db: Session, user_id: int) -> User | None:
    return db.get(User, user_id)


def get_by_email(db: Session, email: str) -> User | None:
    return db.scalar(select(User).where(User.email == email))


def add(db: Session, user: User) -> User:
    db.add(user)
    db.commit()
    return user


def list_for_admin(db: Session, q: str | None, limit: int) -> list[User]:
    """Mọi tài khoản thật (không gồm tài khoản hệ thống `guest`), mới nhất trước."""
    stmt = select(User).where(User.role != ROLE_GUEST)
    if q:
        escaped = q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        like = f"%{escaped}%"
        stmt = stmt.where(
            or_(
                User.full_name.ilike(like, escape="\\"),
                User.email.ilike(like, escape="\\"),
                User.phone.ilike(like, escape="\\"),
            )
        )
    return list(db.scalars(stmt.order_by(User.id.desc()).limit(limit)))


def get_avatar(db: Session, user_id: int) -> bytes | None:
    return db.scalar(select(User.avatar_data).where(User.id == user_id))


def save(db: Session, user: User) -> User:
    db.commit()
    return user
