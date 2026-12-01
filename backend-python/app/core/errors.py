"""Lỗi nghiệp vụ có mã ổn định để frontend dịch."""

from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


class AppError(Exception):
    status_code = 400
    default_code = "bad_request"

    def __init__(self, code: str | None = None, message: str | None = None) -> None:
        self.code = code or self.default_code
        self.message = message or self.code.replace("_", " ")
        super().__init__(self.message)


class NotFoundError(AppError):
    status_code = 404
    default_code = "not_found"


class ConflictError(AppError):
    status_code = 409
    default_code = "conflict"


class UnauthorizedError(AppError):
    status_code = 401
    default_code = "not_authenticated"


class ForbiddenError(AppError):
    status_code = 403
    default_code = "forbidden"


class TooManyAttemptsError(AppError):
    status_code = 429
    default_code = "ticket_locked"


class UnprocessableError(AppError):
    status_code = 422
    default_code = "validation_error"


def _body(code: str, message: str, fields: list[dict[str, str]] | None = None) -> dict:
    error: dict = {"code": code, "message": message}
    if fields is not None:
        error["fields"] = fields
    return {"error": error}


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def _app_error(_: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(_body(exc.code, exc.message), status_code=exc.status_code)

    @app.exception_handler(RequestValidationError)
    async def _validation(_: Request, exc: RequestValidationError) -> JSONResponse:
        # Không phản chiếu lại giá trị người dùng gửi lên (tránh echo payload).
        fields = [
            {"field": ".".join(str(p) for p in err["loc"] if p != "body"), "type": err["type"]}
            for err in exc.errors()
        ]
        return JSONResponse(
            _body("validation_error", "Dữ liệu không hợp lệ", fields), status_code=422
        )

    @app.exception_handler(StarletteHTTPException)
    async def _http(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        code = "not_found" if exc.status_code == 404 else "http_error"
        return JSONResponse(_body(code, str(exc.detail)), status_code=exc.status_code)
