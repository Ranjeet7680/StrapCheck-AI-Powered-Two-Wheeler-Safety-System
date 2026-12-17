"""Emergency SOS, possible crash alert countdown, cancellation, and India 112 guidance endpoints."""

from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.ws import ws_manager
from app.database import get_db
from app.models.entities import EmergencyContact, EmergencyEvent, User
from app.schemas.schemas import EmergencyEventOut, EmergencySOSRequest
from app.security.auth import get_current_user, record_audit_log

router = APIRouter(prefix="/api/emergency", tags=["Emergency SOS"])


@router.post("/sos", response_model=EmergencyEventOut, status_code=status.HTTP_201_CREATED)
async def trigger_sos(
    request: Request,
    payload: EmergencySOSRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    contacts_res = await db.execute(
        select(EmergencyContact).where(EmergencyContact.user_id == current_user.id)
    )
    contacts = contacts_res.scalars().all()
    contact_summaries = [{"name": c.name, "phone": c.phone} for c in contacts]

    lat = payload.latitude if payload.location_consent else None
    lng = payload.longitude if payload.location_consent else None
    loc_text = f"https://www.openstreetmap.org/?mlat={lat}&mlon={lng}#map=16/{lat}/{lng}" if lat and lng else "Location consent not enabled"

    rider_name = current_user.profile.full_name if current_user.profile else current_user.email
    if payload.trigger_type == "possible_crash_sensor":
        msg = (
            f"[StrapCheck Possible Crash Alert] High-G sensor anomaly detected for {rider_name}. "
            f"This is an automated sensor alert, not a confirmed accident. Location: {loc_text}. "
            "If unresponsive, call 112 (India Emergency)."
        )
        initial_status = "countdown"
    else:
        msg = (
            f"[StrapCheck Manual SOS] {rider_name} requested emergency assistance. "
            f"Location: {loc_text}. Please check on them or dial 112 (India Emergency)."
        )
        initial_status = "alert_sent"

    event = EmergencyEvent(
        user_id=current_user.id,
        ride_id=payload.ride_id,
        trigger_type=payload.trigger_type,
        status=initial_status,
        latitude=lat,
        longitude=lng,
        impact_g_force=payload.impact_g_force,
        alert_message=msg,
        contacts_notified=contact_summaries if initial_status == "alert_sent" else [],
    )
    db.add(event)
    await db.flush()
    await record_audit_log(
        db,
        "emergency.sos_triggered",
        "emergency_event",
        event.id,
        actor_user_id=current_user.id,
        request=request,
        metadata={"trigger_type": payload.trigger_type, "status": initial_status},
    )
    await db.commit()
    await db.refresh(event)

    await ws_manager.broadcast_to_user(
        current_user.id,
        {"type": "emergency_event", "event_id": event.id, "status": event.status, "trigger_type": event.trigger_type},
    )
    return EmergencyEventOut.model_validate(event)


@router.post("/sos/{event_id}/cancel", response_model=EmergencyEventOut)
async def cancel_sos(
    event_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(EmergencyEvent).where(EmergencyEvent.id == event_id, EmergencyEvent.user_id == current_user.id)
    )
    event = result.scalar_one_or_none()
    if event is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found.")
    if event.status == "cancelled":
        return EmergencyEventOut.model_validate(event)

    event.status = "cancelled"
    event.resolved_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(event)
    return EmergencyEventOut.model_validate(event)


@router.post("/sos/{event_id}/confirm", response_model=EmergencyEventOut)
async def confirm_sos_dispatch(
    event_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(EmergencyEvent).where(EmergencyEvent.id == event_id, EmergencyEvent.user_id == current_user.id)
    )
    event = result.scalar_one_or_none()
    if event is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found.")
    if event.status == "cancelled":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Cancelled SOS cannot be confirmed.")

    contacts_res = await db.execute(
        select(EmergencyContact).where(EmergencyContact.user_id == current_user.id)
    )
    event.contacts_notified = [{"name": c.name, "phone": c.phone} for c in contacts_res.scalars().all()]
    event.status = "alert_sent"
    await db.commit()
    await db.refresh(event)
    return EmergencyEventOut.model_validate(event)


@router.get("/events", response_model=list[EmergencyEventOut])
async def list_emergency_events(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(EmergencyEvent)
        .where(EmergencyEvent.user_id == current_user.id)
        .order_by(desc(EmergencyEvent.created_at))
        .limit(30)
    )
    return [EmergencyEventOut.model_validate(e) for e in result.scalars().all()]
