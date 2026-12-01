"""Cấu hình ứng dụng, đọc từ biến môi trường / file .env."""

from __future__ import annotations

import secrets
from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parents[2]
SECRET_FILE = BASE_DIR / ".secret_key"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env", env_file_encoding="utf-8", extra="ignore"
    )

    app_env: str = "development"
    database_url: str = f"sqlite:///{(BASE_DIR / 'cinema.db').as_posix()}"
    secret_key: str = ""
    access_token_minutes: int = 60
    seat_hold_minutes: int = 8
    # Rời/đóng trang thanh toán quá số giây này mà chưa trả tiền thì nhả ghế ngay (không đợi hết giờ giữ)
    hold_release_grace_seconds: int = 30
    cookie_secure: bool = False
    cors_origins: list[str] = ["http://localhost:5173"]
    frontend_dist: Path = BASE_DIR.parent / "react-ui" / "dist"
    admin_email: str = "admin@example.com"
    admin_password: str = ""
    auto_seed: bool = True

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"


def _resolve_secret(current: str, production: bool) -> str:
    if current:
        return current
    if production:
        raise RuntimeError("SECRET_KEY là bắt buộc khi APP_ENV=production")
    if SECRET_FILE.exists():
        return SECRET_FILE.read_text(encoding="utf-8").strip()
    generated = secrets.token_urlsafe(48)
    SECRET_FILE.write_text(generated, encoding="utf-8")
    return generated


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    settings.secret_key = _resolve_secret(settings.secret_key, settings.is_production)
    return settings
