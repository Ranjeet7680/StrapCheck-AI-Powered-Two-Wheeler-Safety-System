"""Road Safety Academy interactive modules, quizzes, and educational certificates."""

import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import asc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.entities import LearningModule, QuizResult, User
from app.schemas.schemas import QuizResultOut, QuizSubmissionRequest
from app.security.auth import get_current_user

router = APIRouter(prefix="/api/academy", tags=["Safety Academy"])


@router.get("/modules")
async def list_learning_modules(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(LearningModule).order_by(asc(LearningModule.sort_order)))
    modules = result.scalars().all()
    return [
        {
            "id": m.id,
            "slug": m.slug,
            "title": m.title,
            "category": m.category,
            "duration_minutes": m.duration_minutes,
            "summary": m.summary,
            "content_markdown": m.content_markdown,
            "quiz": [
                {"id": q["id"], "question": q["question"], "options": q["options"]}
                for q in m.quiz_json
            ],
        }
        for m in modules
    ]


@router.get("/progress")
async def get_academy_progress(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    results = (
        await db.execute(select(QuizResult).where(QuizResult.user_id == current_user.id))
    ).scalars().all()
    return [
        {
            "module_id": r.module_id,
            "score_percent": r.score_percent,
            "passed": r.passed,
            "certificate_code": r.certificate_code,
            "completed_at": r.completed_at.isoformat(),
        }
        for r in results
    ]


@router.post("/modules/{module_id}/quiz", response_model=QuizResultOut)
async def submit_module_quiz(
    module_id: str,
    payload: QuizSubmissionRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    module = (
        await db.execute(select(LearningModule).where(LearningModule.id == module_id))
    ).scalar_one_or_none()
    if module is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Learning module not found.")

    questions = module.quiz_json or []
    if len(payload.answers) != len(questions):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please answer every question in the quiz.",
        )

    correct = sum(1 for q, ans in zip(questions, payload.answers) if q.get("correctIndex") == ans)
    score_percent = round((correct / max(len(questions), 1)) * 100)
    passed = score_percent >= 70
    cert_code = f"SC-EDU-{secrets.token_hex(4).upper()}" if passed else None

    result_row = QuizResult(
        user_id=current_user.id,
        module_id=module.id,
        score_percent=score_percent,
        passed=passed,
        certificate_code=cert_code,
    )
    db.add(result_row)
    await db.commit()

    return QuizResultOut(
        module_id=module.id,
        score_percent=score_percent,
        passed=passed,
        certificate_code=cert_code,
    )
