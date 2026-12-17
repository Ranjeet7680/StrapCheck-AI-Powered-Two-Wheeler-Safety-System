"""Consent-based Fleet Management portal APIs."""

import csv
from io import StringIO
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.entities import Fleet, FleetMember, IoTDevice, SafetyCheck, User, UserProfile
from app.schemas.schemas import FleetOverviewOut, FleetRiderOut, FleetRiderRegisterRequest
from app.security.auth import hash_password, record_audit_log, require_roles

router = APIRouter(prefix="/api/fleet", tags=["Fleet Management"])


async def _get_or_create_fleet(db: AsyncSession, manager: User) -> Fleet:
    res = await db.execute(select(Fleet).where(Fleet.manager_id == manager.id).limit(1))
    fleet = res.scalar_one_or_none()
    if fleet is None:
        # Admins can view first fleet or create default
        any_fleet = (await db.execute(select(Fleet).limit(1))).scalar_one_or_none()
        if any_fleet and manager.role == "admin":
            return any_fleet
        fleet = Fleet(
            manager_id=manager.id,
            name="Commercial Safety Fleet",
            organization_code=f"FLEET-{manager.id[:6].upper()}",
            city="Bengaluru",
        )
        db.add(fleet)
        await db.commit()
        await db.refresh(fleet)
    return fleet


@router.get("/riders", response_model=FleetOverviewOut)
async def list_fleet_riders(
    current_user: User = Depends(require_roles("fleet_manager", "admin")),
    db: AsyncSession = Depends(get_db),
):
    fleet = await _get_or_create_fleet(db, current_user)
    members = (
        await db.execute(select(FleetMember).where(FleetMember.fleet_id == fleet.id))
    ).scalars().all()

    riders_out: list[FleetRiderOut] = []
    for member in members:
        rider = (await db.execute(select(User).where(User.id == member.rider_id))).scalar_one_or_none()
        if rider is None:
            continue
        profile = (
            await db.execute(select(UserProfile).where(UserProfile.user_id == rider.id))
        ).scalar_one_or_none()

        device_name = None
        if member.assigned_device_id:
            dev = (
                await db.execute(select(IoTDevice).where(IoTDevice.id == member.assigned_device_id))
            ).scalar_one_or_none()
            if dev:
                device_name = dev.device_name

        # Only expose individual verification history if monitoring consent is granted
        total_checks = 0
        compliance_rate = 0.0
        last_outcome = None
        last_at = None
        if member.monitoring_consent_granted and rider.consent_fleet_monitoring:
            checks = (
                await db.execute(
                    select(SafetyCheck)
                    .where(SafetyCheck.user_id == rider.id)
                    .order_by(desc(SafetyCheck.created_at))
                )
            ).scalars().all()
            total_checks = len(checks)
            if checks:
                completed = sum(1 for c in checks if c.outcome == "checks_completed")
                compliance_rate = round((completed / total_checks) * 100.0, 1)
                last_outcome = checks[0].outcome
                last_at = checks[0].created_at

        riders_out.append(
            FleetRiderOut(
                rider_id=rider.id,
                full_name=profile.full_name if profile else rider.email,
                email=rider.email,
                monitoring_consent_granted=member.monitoring_consent_granted and rider.consent_fleet_monitoring,
                training_completed=member.training_completed,
                assigned_device_name=device_name,
                total_checks=total_checks,
                compliance_rate=compliance_rate,
                last_check_outcome=last_outcome,
                last_check_at=last_at,
            )
        )

    consented = [r for r in riders_out if r.monitoring_consent_granted]
    avg_comp = (
        round(sum(r.compliance_rate for r in consented) / len(consented), 1)
        if consented
        else 0.0
    )

    return FleetOverviewOut(
        fleet_name=fleet.name,
        organization_code=fleet.organization_code,
        total_riders=len(riders_out),
        consented_riders=len(consented),
        average_compliance_rate=avg_comp,
        riders=riders_out,
    )


@router.post("/riders", response_model=FleetRiderOut, status_code=status.HTTP_201_CREATED)
async def register_fleet_rider(
    request: Request,
    payload: FleetRiderRegisterRequest,
    current_user: User = Depends(require_roles("fleet_manager", "admin")),
    db: AsyncSession = Depends(get_db),
):
    fleet = await _get_or_create_fleet(db, current_user)
    rider = (
        await db.execute(select(User).where(User.email == payload.email.lower()))
    ).scalar_one_or_none()

    if rider is None:
        rider = User(
            email=payload.email.lower(),
            password_hash=hash_password("TempFleetRider123!"),
            role="rider",
            is_email_verified=False,
            consent_fleet_monitoring=payload.monitoring_consent_granted,
        )
        db.add(rider)
        await db.flush()
        db.add(UserProfile(user_id=rider.id, full_name=payload.full_name))
        await db.flush()

    existing_member = (
        await db.execute(
            select(FleetMember).where(FleetMember.fleet_id == fleet.id, FleetMember.rider_id == rider.id)
        )
    ).scalar_one_or_none()
    if existing_member is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Rider is already registered in this fleet.")

    member = FleetMember(
        fleet_id=fleet.id,
        rider_id=rider.id,
        assigned_device_id=payload.assigned_device_id,
        monitoring_consent_granted=payload.monitoring_consent_granted,
    )
    db.add(member)
    await record_audit_log(
        db, "fleet.add_rider", "fleet_member", rider.id, actor_user_id=current_user.id, request=request
    )
    await db.commit()

    return FleetRiderOut(
        rider_id=rider.id,
        full_name=payload.full_name,
        email=rider.email,
        monitoring_consent_granted=payload.monitoring_consent_granted and rider.consent_fleet_monitoring,
        training_completed=False,
        assigned_device_name=None,
        total_checks=0,
        compliance_rate=0.0,
    )


@router.get("/export")
async def export_fleet_csv(
    current_user: User = Depends(require_roles("fleet_manager", "admin")),
    db: AsyncSession = Depends(get_db),
):
    overview = await list_fleet_riders(current_user=current_user, db=db)
    buf = StringIO()
    writer = csv.writer(buf)
    writer.writerow([
        "rider_id",
        "full_name",
        "email",
        "monitoring_consent_granted",
        "training_completed",
        "total_checks",
        "compliance_rate",
        "last_check_outcome",
    ])
    for r in overview.riders:
        writer.writerow([
            r.rider_id,
            r.full_name,
            r.email,
            r.monitoring_consent_granted,
            r.training_completed,
            r.total_checks,
            r.compliance_rate,
            r.last_check_outcome or "",
        ])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="strapcheck-fleet-compliance.csv"'},
    )
