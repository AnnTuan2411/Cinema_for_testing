from __future__ import annotations

from datetime import date

from sqlalchemy import JSON, Date, LargeBinary, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base

GENRES = ("action", "drama", "comedy", "sci-fi", "horror", "romance", "animation", "thriller")
AGE_RATINGS = ("P", "T13", "T16", "T18")


class Movie(Base):
    __tablename__ = "movies"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200), index=True)
    synopsis: Mapped[str] = mapped_column(Text)
    genres: Mapped[list[str]] = mapped_column(JSON, default=list)
    duration_minutes: Mapped[int]
    age_rating: Mapped[str] = mapped_column(String(4))
    release_date: Mapped[date] = mapped_column(Date)
    poster_hue: Mapped[int] = mapped_column(default=20)
    score: Mapped[float] = mapped_column(default=0.0)
    # Ảnh poster đã nén WebP 400×600 (MOV-006); version tăng mỗi lần đổi để làm mới cache.
    poster_data: Mapped[bytes | None] = mapped_column(LargeBinary, nullable=True, deferred=True)
    poster_version: Mapped[int] = mapped_column(default=0, server_default="0")
