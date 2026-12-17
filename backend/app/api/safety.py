"""AI helmet/chin strap scan, pre-ride safety checklist verification, and history endpoints."""

import json
import uuid
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.entities import DetectionResult, SafetyCheck, User
from app.schemas.schemas import (
    SafetyCheckOut,
    SafetyScanRequest,
    SafetyScanResponse,
    SafetyVerifyRequest,
)
from app.security.auth import get_current_user, record_audit_log
from app.security.rate_limit import limiter
from app.services.inference_service import inference_service
from app.services.safety_service import evaluate_safety_checklist

router = APIRouter(prefix="/api/safety", tags=["Safety Verification"])


@router.post("/scan", response_model=SafetyScanResponse)
@limiter.limit("45/minute")
async def scan_helmet_and_strap(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Run helmet and chin strap visual assessment on either a JSON request or uploaded image frame.
    Raw camera images are processed in-memory and never persisted by default.
    """
    content_type = request.headers.get("content-type", "")
    image_bytes = None
    image_mime = None
    scan_payload = SafetyScanRequest()

    if "multipart/form-data" in content_type:
        form = await request.form()
        file = form.get("file")
        if file is not None and hasattr(file, "read"):
            image_bytes = await file.read()
            image_mime = getattr(file, "content_type", None)
        meta_raw = form.get("metadata")
        if isinstance(meta_raw, str) and meta_raw.strip():
            scan_payload = SafetyScanRequest.model_validate(json.loads(meta_raw))
    else:
        try:
            body = await request.json()
            if isinstance(body, dict):
                scan_payload = SafetyScanRequest.model_validate(body)
        except Exception:
            scan_payload = SafetyScanRequest()

    scan_id = str(uuid.uuid4())
    try:
        result = inference_service.run_scan(
            scan_id=scan_id,
            payload=scan_payload,
            image_bytes=image_bytes,
            content_type=image_mime,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    for det in result.detections:
        db.add(
            DetectionResult(
                user_id=current_user.id,
                model_version=result.model_version,
                inference_mode=result.inference_mode,
                subject_role=det.subject_role,
                helmet_class=det.helmet_class,
                strap_class=det.strap_class,
                helmet_confidence=det.helmet_confidence,
                strap_confidence=det.strap_confidence,
                lighting_quality=result.lighting_quality,
                bbox_json={
                    "x": det.x,
                    "y": det.y,
                    "width": det.width,
                    "height": det.height,
                },
                inference_latency_ms=result.inference_latency_ms,
            )
        )

    await db.commit()
    return result


@router.post("/verify", response_model=SafetyCheckOut, status_code=status.HTTP_201_CREATED)
async def verify_pre_ride_checklist(
    request: Request,
    payload: SafetyVerifyRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    score, outcome, guidance_items = evaluate_safety_checklist(payload)
    check = SafetyCheck(
        user_id=current_user.id,
        device_id=payload.device_id,
        rider_helmet_status=payload.rider_helmet_status,
        rider_strap_status=payload.rider_strap_status,
        manual_fit_inspected=payload.manual_fit_inspected,
        passenger_present=payload.passenger_present,
        passenger_helmet_status=payload.passenger_helmet_status,
        passenger_strap_status=payload.passenger_strap_status,
        vehicle_condition_checked=payload.vehicle_condition_checked,
        emergency_contact_ready=payload.emergency_contact_ready,
        safety_score=score,
        outcome=outcome,
        is_demo_mode=payload.is_demo_mode,
        notes=payload.notes,
    )
    db.add(check)
    await db.flush()
    await record_audit_log(
        db,
        "safety.verify",
        "safety_check",
        check.id,
        actor_user_id=current_user.id,
        request=request,
        metadata={"score": score, "outcome": outcome},
    )
    await db.commit()
    await db.refresh(check)

    out = SafetyCheckOut.model_validate(check)
    out.guidance_items = guidance_items
    return out


@router.get("/history", response_model=list[SafetyCheckOut])
async def get_safety_history(
    limit: int = 25,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(SafetyCheck)
        .where(SafetyCheck.user_id == current_user.id)
        .order_by(desc(SafetyCheck.created_at))
        .limit(min(limit, 100))
    )
    return [SafetyCheckOut.model_validate(item) for item in result.scalars().all()]
