from __future__ import annotations

from fastapi import APIRouter, Response, status

from app.core.security import COOKIE_NAME
from app.modules.auth import service
from app.modules.auth.cookies import set_session_cookie
from app.modules.auth.deps import CurrentUser, DbSession
from app.modules.auth.schemas import LoginIn, RegisterIn
from app.modules.users.schemas import UserOut

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(data: RegisterIn, response: Response, db: DbSession) -> UserOut:
    user, token = service.register(db, data)
    set_session_cookie(response, token)
    return UserOut.model_validate(user)


@router.post("/login", response_model=UserOut)
def login(data: LoginIn, response: Response, db: DbSession) -> UserOut:
    user, token = service.login(db, data)
    set_session_cookie(response, token)
    return UserOut.model_validate(user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout() -> Response:
    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    response.delete_cookie(COOKIE_NAME, path="/")
    return response


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser) -> UserOut:
    return UserOut.model_validate(user)
