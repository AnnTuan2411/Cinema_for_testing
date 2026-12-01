from __future__ import annotations

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Cinema(Base):
    __tablename__ = "cinemas"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    city: Mapped[str] = mapped_column(String(80))
    address: Mapped[str] = mapped_column(String(200))

    rooms: Mapped[list[Room]] = relationship(back_populates="cinema", order_by="Room.id")


class Room(Base):
    __tablename__ = "rooms"

    id: Mapped[int] = mapped_column(primary_key=True)
    cinema_id: Mapped[int] = mapped_column(ForeignKey("cinemas.id", ondelete="CASCADE"))
    name: Mapped[str] = mapped_column(String(40))
    seat_rows: Mapped[int]
    seat_cols: Mapped[int]

    cinema: Mapped[Cinema] = relationship(back_populates="rooms")
