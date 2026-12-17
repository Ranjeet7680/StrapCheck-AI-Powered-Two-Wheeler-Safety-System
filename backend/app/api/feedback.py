"""Public and authenticated feedback / privacy request submission endpoint."""

from typing import Optional
from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.entities import User, UserFeedback
from app.schemas.schemas import FeedbackCreateRequest
from app.security.auth import get_optional_user
from app.security.rate_limit import limiter

router = APIRouter(prefix="/api/feedback", tags=["Feedback"])


@router.post("", status_code=status.HTTP_201_CREATED)
@limiter.limit("15/minute")
async def submit_feedback(
    request: Request,
    payload: FeedbackCreateRequest,
    current_user: Optional[User] = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
):
    item = UserFeedback(
        user_id=current_user.id if current_user else None,
        name=payload.name,
        email=payload.email.lower(),
        category=payload.category,
        message=payload.message,
    )
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return {"id": item.id, "status": "received", "category": item.category}
