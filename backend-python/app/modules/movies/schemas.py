from __future__ import annotations

from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, computed_field, field_validator

from app.core.types import PlainText
from app.modules.movies.models import GENRES

AgeRating = Literal["P", "T13", "T16", "T18"]
MovieStatus = Literal["now_showing", "coming_soon"]


class MovieBase(BaseModel):
    title: PlainText = Field(min_length=1, max_length=200)
    synopsis: PlainText = Field(min_length=1, max_length=4000)
    genres: list[str] = Field(min_length=1, max_length=4)
    duration_minutes: int = Field(ge=30, le=300)
    age_rating: AgeRating
    release_date: date
    poster_hue: int = Field(ge=0, le=359)
    score: float = Field(ge=0, le=10)

    @field_validator("genres")
    @classmethod
    def _known_genres(cls, value: list[str]) -> list[str]:
        if any(g not in GENRES for g in value):
            raise ValueError("unknown_genre")
        return list(dict.fromkeys(value))


class MovieCreate(MovieBase):
    pass


class MovieUpdate(MovieBase):
    pass


class MovieOut(MovieBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    poster_version: int = 0  # 0 = chưa có ảnh; ảnh lấy qua GET /movies/{id}/poster?v=<version>

    @computed_field  # type: ignore[prop-decorator]
    @property
    def status(self) -> MovieStatus:
        return "now_showing" if self.release_date <= date.today() else "coming_soon"
