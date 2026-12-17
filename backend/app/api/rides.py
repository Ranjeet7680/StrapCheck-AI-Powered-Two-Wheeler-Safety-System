"""Ride tracking, history, and downloadable ride safety report endpoints."""

from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.entities import Ride, SafetyCheck, User
from app.schemas.schemas import RideEndRequest, RideOut, RideStartRequest
from app.security.auth import get_current_user

router = APIRouter(prefix="/api/rides", tags=["Rides"])


def _ensure_utc(dt: datetime) -> datetime:
    return dt if dt.tzinfo is not None else dt.replace(tzinfo=timezone.utc)


@router.post("/start", response_model=RideOut, status_code=status.HTTP_201_CREATED)
async def start_ride(
    payload: RideStartRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    ride = Ride(
        user_id=current_user.id,
        safety_check_id=payload.safety_check_id,
        status="active",
        start_time=datetime.now(timezone.utc),
        start_lat=payload.start_lat if payload.location_consent else None,
        start_lng=payload.start_lng if payload.location_consent else None,
        route_points=(
            [{"lat": payload.start_lat, "lng": payload.start_lng}]
            if payload.location_consent and payload.start_lat is not None and payload.start_lng is not None
            else []
        ),
        passenger_onboard=payload.passenger_onboard,
    )
    db.add(ride)
    await db.commit()
    await db.refresh(ride)
    return RideOut.model_validate(ride)


@router.post("/end", response_model=RideOut)
async def end_ride(
    payload: RideEndRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Ride).where(Ride.id == payload.ride_id, Ride.user_id == current_user.id)
    )
    ride = result.scalar_one_or_none()
    if ride is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")

    now = datetime.now(timezone.utc)
    ride.status = "completed"
    ride.end_time = now
    ride.duration_seconds = max(1, int((now - _ensure_utc(ride.start_time)).total_seconds()))
    if payload.distance_km is not None:
        ride.distance_km = payload.distance_km
    if payload.end_lat is not None and payload.end_lng is not None:
        ride.end_lat = payload.end_lat
        ride.end_lng = payload.end_lng
    if payload.route_points:
        ride.route_points = payload.route_points

    await db.commit()
    await db.refresh(ride)
    return RideOut.model_validate(ride)


@router.get("/history", response_model=list[RideOut])
async def get_ride_history(
    limit: int = 25,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Ride)
        .where(Ride.user_id == current_user.id)
        .order_by(desc(Ride.start_time))
        .limit(min(limit, 100))
    )
    return [RideOut.model_validate(r) for r in result.scalars().all()]


@router.get("/{ride_id}/report")
async def download_ride_report(
    ride_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Ride).where(Ride.id == ride_id, Ride.user_id == current_user.id)
    )
    ride = result.scalar_one_or_none()
    if ride is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ride not found.")

    safety_summary = None
    if ride.safety_check_id:
        chk = (
            await db.execute(select(SafetyCheck).where(SafetyCheck.id == ride.safety_check_id))
        ).scalar_one_or_none()
        if chk:
            safety_summary = {
                "safety_score": chk.safety_score,
                "outcome": chk.outcome,
                "rider_helmet_status": chk.rider_helmet_status,
                "rider_strap_status": chk.rider_strap_status,
                "manual_fit_inspected": chk.manual_fit_inspected,
            }

    report = {
        "platform": "StrapCheck AI",
        "ride_id": ride.id,
        "status": ride.status,
        "start_time": ride.start_time.isoformat(),
        "end_time": ride.end_time.isoformat() if ride.end_time else None,
        "duration_seconds": ride.duration_seconds,
        "distance_km": ride.distance_km,
        "passenger_onboard": ride.passenger_onboard,
        "pre_ride_verification": safety_summary,
        "disclaimer": "Pre-ride check record only. Does not certify crashworthiness or guarantee ride safety.",
    }
    return JSONResponse(
        content=report,
        headers={"Content-Disposition": f'attachment; filename="strapcheck-ride-{ride.id}.json"'},
    )
