"""Nghiệp vụ người dùng. `auth` và `admin`/seed gọi qua đây."""

from __future__ import annotations

from sqlalchemy.orm import Session

from app.core.errors import ConflictError, NotFoundError, UnprocessableError
from app.core.security import hash_password, verify_password
from app.modules.users import repository
from app.modules.users.avatar import process_avatar
from app.modules.users.models import ROLE_GUEST, ROLE_USER, User
from app.modules.users.schemas import ProfileUpdate


def normalize_email(email: str) -> str:
    return email.strip().lower()


def get_user(db: Session, user_id: int) -> User | None:
    return repository.get_by_id(db, user_id)


def find_by_email(db: Session, email: str) -> User | None:
    return repository.get_by_email(db, normalize_email(email))


GUEST_EMAIL = "guest@guest.invalid"  # TLD .invalid bị EmailStr từ chối => không thể đăng nhập


def get_guest_user(db: Session) -> User:
    """Tài khoản hệ thống cho đơn của khách (thoả khoá ngoại user_id)."""
    user = repository.get_by_email(db, GUEST_EMAIL)
    if user is None:
        user = repository.add(
            db,
            User(email=GUEST_EMAIL, full_name="Guest", password_hash="!", role=ROLE_GUEST),
        )
    return user


def update_profile(db: Session, user: User, data: ProfileUpdate) -> User:
    """PRF-001: cập nhật họ tên, số điện thoại, ngày sinh, giới tính."""
    user.full_name = data.full_name
    user.phone = data.phone
    user.birth_date = data.birth_date
    user.gender = data.gender
    return repository.save(db, user)


def list_for_admin(db: Session, q: str | None = None, limit: int = 300) -> list[User]:
    return repository.list_for_admin(db, q.strip() if q else None, limit)


def set_avatar(db: Session, user: User, raw: bytes) -> User:
    """PRF-006/007: ảnh được xác thực và mã hoá lại trước khi lưu."""
    user.avatar_data = process_avatar(raw)
    user.avatar_version += 1
    return repository.save(db, user)


def remove_avatar(db: Session, user: User) -> User:
    user.avatar_data = None
    user.avatar_version = 0
    return repository.save(db, user)


def get_avatar_bytes(db: Session, user: User) -> bytes:
    data = repository.get_avatar(db, user.id)
    if not data:
        raise NotFoundError("avatar_not_found")
    return data


def change_password(db: Session, user: User, current_password: str, new_password: str) -> None:
    """PRF-003: phải đúng mật khẩu hiện tại; mật khẩu mới được băm."""
    if not verify_password(current_password, user.password_hash):
        raise UnprocessableError("wrong_password")
    user.password_hash = hash_password(new_password)
    repository.save(db, user)


def create_user(
    db: Session, *, email: str, full_name: str, password: str, role: str = ROLE_USER
) -> User:
    email = normalize_email(email)
    if repository.get_by_email(db, email):
        raise ConflictError("email_taken")
    user = User(
        email=email, full_name=full_name, password_hash=hash_password(password), role=role
    )
    return repository.add(db, user)
