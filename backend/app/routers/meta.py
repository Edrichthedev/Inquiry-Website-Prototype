from fastapi import APIRouter

from app.domain import CATEGORIES, STATUSES

router = APIRouter(tags=["meta"])


@router.get("/meta")
async def meta() -> dict[str, list[str]]:
    """Controlled vocabulary the frontend uses to build select inputs."""
    return {"categories": list(CATEGORIES), "statuses": list(STATUSES)}
