from __future__ import annotations

from fastapi import APIRouter, Request, Response, status

from app.core.images import read_limited_body
from app.modules.auth.deps import CurrentUser, DbSession
from app.modules.users import service
from app.modules.users.avatar import MAX_BYTES
from app.modules.users.schemas import PasswordChange, ProfileUpdate, UserOut

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("", response_model=UserOut)
def get_profile(user: CurrentUser) -> UserOut:
    return UserOut.model_validate(user)


@router.put("", response_model=UserOut)
def update_profile(data: ProfileUpdate, user: CurrentUser, db: DbSession) -> UserOut:
    return UserOut.model_validate(service.update_profile(db, user, data))


@router.put("/password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(data: PasswordChange, user: CurrentUser, db: DbSession) -> Response:
    service.change_password(db, user, data.current_password, data.new_password)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.put("/avatar", response_model=UserOut)
async def upload_avatar(request: Request, user: CurrentUser, db: DbSession) -> UserOut:
    """Thân request là byte ảnh thô. Giới hạn 2 MB khi ĐỌC LUỒNG (không nạp hết rồi mới kiểm)."""
    raw = await read_limited_body(request, MAX_BYTES)
    return UserOut.model_validate(service.set_avatar(db, user, raw))


@router.get("/avatar")
def get_avatar(user: CurrentUser, db: DbSession) -> Response:
    return Response(
        content=service.get_avatar_bytes(db, user),
        media_type="image/webp",
        headers={"Content-Disposition": "inline", "X-Content-Type-Options": "nosniff"},
    )


@router.delete("/avatar", response_model=UserOut)
def delete_avatar(user: CurrentUser, db: DbSession) -> UserOut:
    return UserOut.model_validate(service.remove_avatar(db, user))
