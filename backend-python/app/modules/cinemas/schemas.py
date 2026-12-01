from __future__ import annotations

from pydantic import BaseModel, ConfigDict


class RoomOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    seat_rows: int
    seat_cols: int


class CinemaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    city: str
    address: str
    rooms: list[RoomOut]
