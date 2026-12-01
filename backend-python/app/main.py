"""Điểm vào FastAPI: gắn middleware bảo mật, router theo module, và phục vụ SPA đã build."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException
from starlette.staticfiles import StaticFiles
from starlette.types import Scope

from app.core.config import get_settings
from app.core.database import init_db
from app.core.errors import register_error_handlers
from app.middleware.csrf import CsrfMiddleware
from app.middleware.security_headers import SecurityHeadersMiddleware
from app.modules.admin.router import router as admin_router
from app.modules.auth.router import router as auth_router
from app.modules.bookings.router import router as bookings_router
from app.modules.cinemas.router import router as cinemas_router
from app.modules.memberships.router import router as memberships_router
from app.modules.concessions.router import router as concessions_router
from app.modules.movies.router import router as movies_router
from app.modules.payments.router import router as payments_router
from app.modules.realtime.router import router as realtime_router
from app.modules.showtimes.router import router as showtimes_router
from app.modules.users.router import router as profile_router

API_PREFIX = "/api/v1"


class SPAStaticFiles(StaticFiles):
    """Phục vụ bản build React; đường dẫn lạ trả index.html để router phía client xử lý."""

    async def get_response(self, path: str, scope: Scope):  # type: ignore[no-untyped-def]
        if path.startswith("api/"):
            raise HTTPException(status_code=404)
        try:
            return await super().get_response(path, scope)
        except HTTPException as exc:
            if exc.status_code != 404:
                raise
            return await super().get_response("index.html", scope)


HOLD_SWEEP_SECONDS = 5


def _sweep_expired_holds() -> None:
    from app.core.database import SessionLocal, utcnow
    from app.modules.bookings import service as bookings_service

    with SessionLocal() as db:
        bookings_service.expire_stale(db, utcnow())


async def _expire_holds_forever() -> None:
    """Nhả ghế hết hạn giữ đúng lúc (không đợi có người mở trang) và báo realtime."""
    while True:
        await asyncio.sleep(HOLD_SWEEP_SECONDS)
        try:
            await asyncio.to_thread(_sweep_expired_holds)
        except Exception:  # noqa: BLE001 - vòng quét không được chết vì một lỗi tạm thời
            logging.getLogger(__name__).exception("Quét hết hạn giữ ghế lỗi")


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    if settings.auto_seed:
        from app.seed import seed_all

        seed_all()
    else:
        init_db()
    sweeper = asyncio.create_task(_expire_holds_forever())
    try:
        yield
    finally:
        sweeper.cancel()


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="CineBook API",
        lifespan=lifespan,
        # Swagger UI chỉ bật ở dev (CSP riêng cho đúng đường dẫn này, xem security_headers.py)
        docs_url=None if settings.is_production else f"{API_PREFIX}/docs",
        redoc_url=None,
        openapi_url=None if settings.is_production else f"{API_PREFIX}/openapi.json",
    )
    register_error_handlers(app)

    api = APIRouter(prefix=API_PREFIX)
    for router in (
        auth_router,
        profile_router,
        memberships_router,
        concessions_router,
        movies_router,
        cinemas_router,
        showtimes_router,
        bookings_router,
        payments_router,
        admin_router,
        realtime_router,
    ):
        api.include_router(router)

    @api.get("/health", tags=["system"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    app.include_router(api)

    dist = Path(settings.frontend_dist)
    if (dist / "index.html").exists():
        app.mount("/", SPAStaticFiles(directory=dist, html=True), name="spa")

    # Thứ tự add_middleware: cái thêm SAU CÙNG nằm ngoài cùng -> SecurityHeaders bọc tất cả.
    app.add_middleware(CsrfMiddleware, allowed_origins=settings.cors_origins)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Content-Type", "X-Requested-With"],
    )
    app.add_middleware(SecurityHeadersMiddleware)
    return app


app = create_app()
