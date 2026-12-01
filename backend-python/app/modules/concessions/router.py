from __future__ import annotations

from fastapi import APIRouter, Response

from app.modules.auth.deps import DbSession
from app.modules.concessions import service
from app.modules.concessions.schemas import ComboOut

router = APIRouter(prefix="/concessions", tags=["concessions"])


@router.get("", response_model=list[ComboOut])
def list_combos(db: DbSession) -> list[ComboOut]:
    return [ComboOut.model_validate(c) for c in service.list_active(db)]


@router.get("/{combo_id}/image")
def get_image(combo_id: int, db: DbSession) -> Response:
    """Ảnh công khai; URL có `?v=<image_version>` nên cache được lâu."""
    return Response(
        content=service.get_image_bytes(db, combo_id),
        media_type="image/webp",
        headers={"Cache-Control": "public, max-age=31536000, immutable"},
    )
