"""Protected Admin Dashboard APIs: system health, users, roles, devices, model metrics, audit logs."""

from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.entities import (
    AuditLog,
    DetectionResult,
    EmergencyEvent,
    IoTDevice,
    Ride,
    SafetyCheck,
    User,
    UserFeedback,
)
from app.schemas.schemas import RoleUpdateRequest
from app.security.auth import record_audit_log, require_roles
from app.services.inference_service import inference_service

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/system-health")
async def get_system_health(
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db),
):
    users_count = (await db.execute(select(func.count(User.id)))).scalar() or 0
    checks_count = (await db.execute(select(func.count(SafetyCheck.id)))).scalar() or 0
    devices_count = (await db.execute(select(func.count(IoTDevice.id)))).scalar() or 0
    rides_count = (await db.execute(select(func.count(Ride.id)))).scalar() or 0
    sos_count = (await db.execute(select(func.count(EmergencyEvent.id)))).scalar() or 0
    open_feedback = (
        await db.execute(select(func.count(UserFeedback.id)).where(UserFeedback.status == "open"))
    ).scalar() or 0

    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "database_connected": True,
        "ai_inference_mode": inference_service.mode,
        "ai_model_version": inference_service.model_version,
        "weights_loaded": inference_service.weights_available,
        "counts": {
            "users": users_count,
            "safety_checks": checks_count,
            "iot_devices": devices_count,
            "rides": rides_count,
            "emergency_events": sos_count,
            "open_feedback": open_feedback,
        },
    }


@router.get("/users")
async def list_users(
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(User).options(selectinload(User.profile)).order_by(desc(User.created_at))
    )
    users = result.scalars().all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.profile.full_name if u.profile else "",
            "role": u.role,
            "is_active": u.is_active,
            "is_email_verified": u.is_email_verified,
            "created_at": u.created_at.isoformat(),
        }
        for u in users
    ]


@router.patch("/users/{user_id}/role")
async def update_user_role(
    request: Request,
    user_id: str,
    payload: RoleUpdateRequest,
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db),
):
    user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    user.role = payload.role
    await record_audit_log(
        db,
        "admin.update_role",
        "user",
        user.id,
        actor_user_id=current_user.id,
        request=request,
        metadata={"new_role": payload.role},
    )
    await db.commit()
    return {"id": user.id, "role": user.role}


@router.get("/devices")
async def list_all_devices(
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db),
):
    devices = (await db.execute(select(IoTDevice).order_by(desc(IoTDevice.updated_at)))).scalars().all()
    return [
        {
            "id": d.id,
            "device_uid": d.device_uid,
            "device_name": d.device_name,
            "protocol": d.protocol,
            "battery_percent": d.battery_percent,
            "connection_status": d.connection_status,
            "is_simulated": d.is_simulated,
        }
        for d in devices
    ]


@router.get("/model-performance")
async def get_model_performance(
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db),
):
    detections = (
        await db.execute(select(DetectionResult).order_by(desc(DetectionResult.created_at)).limit(200))
    ).scalars().all()
    total = len(detections)
    avg_helmet_conf = round(sum(d.helmet_confidence for d in detections) / total, 3) if total else 0.0
    avg_strap_conf = round(sum(d.strap_confidence for d in detections) / total, 3) if total else 0.0
    avg_latency = round(sum((d.inference_latency_ms or 0) for d in detections) / total, 2) if total else 0.0
    uncertain_count = sum(1 for d in detections if d.strap_class == "Verification uncertain")

    return {
        "inference_mode": inference_service.mode,
        "model_version": inference_service.model_version,
        "weights_loaded": inference_service.weights_available,
        "total_logged_detections": total,
        "avg_helmet_confidence": avg_helmet_conf,
        "avg_strap_confidence": avg_strap_conf,
        "avg_latency_ms": avg_latency,
        "uncertain_rate_percent": round((uncertain_count / total) * 100.0, 1) if total else 0.0,
    }


@router.get("/audit-logs")
async def get_audit_logs(
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db),
):
    logs = (await db.execute(select(AuditLog).order_by(desc(AuditLog.created_at)).limit(100))).scalars().all()
    return [
        {
            "id": l.id,
            "actor_user_id": l.actor_user_id,
            "action": l.action,
            "resource_type": l.resource_type,
            "resource_id": l.resource_id,
            "metadata": l.metadata_json,
            "created_at": l.created_at.isoformat(),
        }
        for l in logs
    ]


@router.get("/feedback")
async def list_feedback(
    current_user: User = Depends(require_roles("admin")),
    db: AsyncSession = Depends(get_db),
):
    items = (await db.execute(select(UserFeedback).order_by(desc(UserFeedback.created_at)).limit(100))).scalars().all()
    return [
        {
            "id": f.id,
            "name": f.name,
            "email": f.email,
            "category": f.category,
            "message": f.message,
            "status": f.status,
            "created_at": f.created_at.isoformat(),
        }
        for f in items
    ]
