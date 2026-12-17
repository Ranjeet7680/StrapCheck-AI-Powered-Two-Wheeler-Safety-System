"""Database-driven safety analytics and CSV report export endpoints."""

from collections import defaultdict
import csv
from datetime import datetime, timezone
from io import StringIO
from typing import Optional
from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.entities import IoTDevice, SafetyCheck, User
from app.schemas.schemas import AnalyticsSummaryOut, SafetyCheckOut, TrendPoint
from app.security.auth import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


def _parse_iso_date(value: Optional[str]) -> Optional[datetime]:
    if not value:
        return None
    dt = datetime.fromisoformat(value)
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


@router.get("/summary", response_model=AnalyticsSummaryOut)
async def get_analytics_summary(
    start_date: Optional[str] = Query(default=None),
    end_date: Optional[str] = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(SafetyCheck).order_by(desc(SafetyCheck.created_at))
    if current_user.role == "rider":
        query = query.where(SafetyCheck.user_id == current_user.id)

    start_dt = _parse_iso_date(start_date)
    end_dt = _parse_iso_date(end_date)
    if start_dt:
        query = query.where(SafetyCheck.created_at >= start_dt)
    if end_dt:
        query = query.where(SafetyCheck.created_at <= end_dt)

    checks = (await db.execute(query)).scalars().all()
    total = len(checks)

    devices_q = select(IoTDevice)
    if current_user.role == "rider":
        devices_q = devices_q.where(IoTDevice.user_id == current_user.id)
    devices = (await db.execute(devices_q)).scalars().all()

    if total == 0:
        return AnalyticsSummaryOut(
            total_checks=0,
            helmet_compliance_rate=0.0,
            strap_verification_rate=0.0,
            uncertain_detection_rate=0.0,
            passenger_compliance_rate=0.0,
            connected_device_reliability=100.0 if devices else 0.0,
            average_safety_score=0.0,
            trends=[],
            recent_checks=[],
        )

    helmet_ok = sum(1 for c in checks if c.rider_helmet_status == "detected")
    strap_ok = sum(1 for c in checks if c.rider_strap_status == "appears_fastened")
    uncertain = sum(
        1
        for c in checks
        if c.outcome == "unable_to_verify"
        or c.rider_strap_status in {"uncertain", "not_visible"}
        or c.rider_helmet_status == "uncertain"
    )
    passenger_checks = [c for c in checks if c.passenger_present]
    passenger_ok = (
        sum(
            1
            for c in passenger_checks
            if c.passenger_helmet_status == "detected" and c.passenger_strap_status == "appears_fastened"
        )
        / len(passenger_checks)
        * 100.0
        if passenger_checks
        else 100.0
    )

    connected_devices = sum(1 for d in devices if d.connection_status in {"connected", "simulated"})
    device_reliability = round((connected_devices / len(devices)) * 100.0, 1) if devices else 0.0

    grouped: dict[str, list[SafetyCheck]] = defaultdict(list)
    for c in checks:
        grouped[c.created_at.strftime("%Y-%m-%d")].append(c)

    trends = []
    for day in sorted(grouped.keys()):
        day_checks = grouped[day]
        completed = sum(1 for c in day_checks if c.outcome == "checks_completed")
        trends.append(
            TrendPoint(
                date=day,
                total_checks=len(day_checks),
                completed_checks=completed,
                compliance_rate=round((completed / len(day_checks)) * 100.0, 1),
            )
        )

    return AnalyticsSummaryOut(
        total_checks=total,
        helmet_compliance_rate=round((helmet_ok / total) * 100.0, 1),
        strap_verification_rate=round((strap_ok / total) * 100.0, 1),
        uncertain_detection_rate=round((uncertain / total) * 100.0, 1),
        passenger_compliance_rate=round(passenger_ok, 1),
        connected_device_reliability=device_reliability,
        average_safety_score=round(sum(c.safety_score for c in checks) / total, 1),
        trends=trends,
        recent_checks=[SafetyCheckOut.model_validate(c) for c in checks[:10]],
    )


@router.get("/export")
async def export_analytics_csv(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(SafetyCheck).order_by(desc(SafetyCheck.created_at))
    if current_user.role == "rider":
        query = query.where(SafetyCheck.user_id == current_user.id)
    checks = (await db.execute(query)).scalars().all()

    buf = StringIO()
    writer = csv.writer(buf)
    writer.writerow([
        "id",
        "created_at",
        "rider_helmet_status",
        "rider_strap_status",
        "manual_fit_inspected",
        "passenger_present",
        "safety_score",
        "outcome",
        "is_demo_mode",
    ])
    for c in checks:
        writer.writerow([
            c.id,
            c.created_at.isoformat(),
            c.rider_helmet_status,
            c.rider_strap_status,
            c.manual_fit_inspected,
            c.passenger_present,
            c.safety_score,
            c.outcome,
            c.is_demo_mode,
        ])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="strapcheck-analytics-report.csv"'},
    )
