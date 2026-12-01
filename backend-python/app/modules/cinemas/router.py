from __future__ import annotations

from fastapi import APIRouter

from app.modules.auth.deps import DbSession
from app.modules.cinemas import service
from app.modules.cinemas.schemas import CinemaOut

router = APIRouter(prefix="/cinemas", tags=["cinemas"])


@router.get("", response_model=list[CinemaOut])
def list_cinemas(db: DbSession) -> list[CinemaOut]:
    return [CinemaOut.model_validate(c) for c in service.list_cinemas(db)]
