"""User profile, emergency contacts, privacy consent, and account deletion endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.entities import EmergencyContact, User, UserProfile
from app.schemas.schemas import (
    EmergencyContactCreate,
    EmergencyContactOut,
    UserMeResponse,
    UserUpdateRequest,
)
from app.security.auth import get_current_user, record_audit_log

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/me", response_model=UserMeResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserMeResponse.model_validate(current_user)


@router.patch("/me", response_model=UserMeResponse)
async def update_me(
    request: Request,
    payload: UserUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    profile = current_user.profile
    if profile is None:
        profile = UserProfile(user_id=current_user.id, full_name=current_user.email.split("@")[0])
        db.add(profile)
        await db.flush()

    for field in (
        "full_name",
        "avatar_url",
        "preferred_language",
        "vehicle_type",
        "notify_pre_ride",
        "notify_sos_alerts",
        "notify_device_battery",
    ):
        val = getattr(payload, field)
        if val is not None:
            setattr(profile, field, val)

    for consent_field in (
        "consent_camera_processing",
        "consent_location_sharing",
        "consent_fleet_monitoring",
    ):
        val = getattr(payload, consent_field)
        if val is not None:
            setattr(current_user, consent_field, val)

    await record_audit_log(db, "user.update_profile", "user", current_user.id, actor_user_id=current_user.id, request=request)
    await db.commit()
    await db.refresh(current_user)
    return UserMeResponse.model_validate(current_user)


@router.delete("/me", status_code=status.HTTP_200_OK)
async def delete_my_account(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete account and cascade associated safety/ride records per privacy controls."""
    user_id = current_user.id
    await record_audit_log(db, "user.delete_account", "user", user_id, actor_user_id=None, request=request)
    await db.delete(current_user)
    await db.commit()
    return {"status": "deleted", "user_id": user_id}


@router.get("/me/emergency-contacts", response_model=list[EmergencyContactOut])
async def list_emergency_contacts(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(EmergencyContact).where(EmergencyContact.user_id == current_user.id)
    )
    return [EmergencyContactOut.model_validate(c) for c in result.scalars().all()]


@router.post("/me/emergency-contacts", response_model=EmergencyContactOut, status_code=status.HTTP_201_CREATED)
async def add_emergency_contact(
    payload: EmergencyContactCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    contact = EmergencyContact(
        user_id=current_user.id,
        name=payload.name,
        phone=payload.phone,
        relationship_label=payload.relationship_label,
        is_primary=payload.is_primary,
    )
    db.add(contact)
    await db.commit()
    await db.refresh(contact)
    return EmergencyContactOut.model_validate(contact)


@router.delete("/me/emergency-contacts/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_emergency_contact(
    contact_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(EmergencyContact).where(
            EmergencyContact.id == contact_id,
            EmergencyContact.user_id == current_user.id,
        )
    )
    contact = result.scalar_one_or_none()
    if contact is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency contact not found.")
    await db.delete(contact)
    await db.commit()
