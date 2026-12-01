from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.core.types import PlainText

ComboKind = Literal["popcorn", "drink", "combo"]


class ComboIn(BaseModel):
    name: PlainText = Field(min_length=1, max_length=80)
    description: PlainText = Field(default="", max_length=200)
    price_vnd: int = Field(ge=5_000, le=2_000_000)
    kind: ComboKind = "combo"
    hue: int = Field(default=30, ge=0, le=359)
    is_active: bool = True
    sort_order: int = Field(default=0, ge=0, le=1000)


class ComboOut(ComboIn):
    model_config = ConfigDict(from_attributes=True)

    id: int
    image_version: int = 0  # 0 = chưa có ảnh; ảnh lấy qua GET /concessions/{id}/image?v=<version>
