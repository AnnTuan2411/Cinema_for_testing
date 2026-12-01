from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import AwareDatetime, BaseModel, Field


class ShowtimeIn(BaseModel):
    movie_id: int = Field(ge=1)
    room_id: int = Field(ge=1)
    starts_at: AwareDatetime
    price_vnd: int = Field(ge=30_000, le=500_000)


class ShowtimeOut(BaseModel):
    id: int
    movie_id: int
    movie_title: str
    room_id: int
    room_name: str
    cinema_id: int
    cinema_name: str
    starts_at: datetime
    price_vnd: int


SeatStatus = Literal["available", "held", "booked"]


class SeatOut(BaseModel):
    code: str
    row: int
    col: int
    kind: Literal["standard", "vip"]
    status: SeatStatus
    price_vnd: int


class SeatMapOut(BaseModel):
    showtime_id: int
    rows: int
    cols: int
    seats: list[SeatOut]
