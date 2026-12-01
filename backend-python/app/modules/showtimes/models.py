from __future__ import annotations

from datetime import datetime

from sqlalchemy import ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base, UTCDateTime


class Showtime(Base):
    __tablename__ = "showtimes"
    __table_args__ = (Index("ix_showtimes_movie_start", "movie_id", "starts_at"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    movie_id: Mapped[int] = mapped_column(ForeignKey("movies.id", ondelete="RESTRICT"))
    room_id: Mapped[int] = mapped_column(ForeignKey("rooms.id", ondelete="RESTRICT"))
    starts_at: Mapped[datetime] = mapped_column(UTCDateTime, index=True)
    price_vnd: Mapped[int]

    movie: Mapped["Movie"] = relationship(lazy="joined")  # noqa: F821
    room: Mapped["Room"] = relationship(lazy="joined")  # noqa: F821
