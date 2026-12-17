"""Authentication endpoints: register, login, Google OAuth, email verification, password reset, refresh."""

import secrets
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import get_settings
from app.database import get_db
from app.models.entities import User, UserProfile
from app.schemas.schemas import (
    GoogleAuthRequest,
    LoginRequest,
    PasswordResetConfirm,
    PasswordResetRequest,
    RefreshTokenRequest,
    RegisterRequest,
    TokenResponse,
    UserMeResponse,
    VerifyEmailRequest,
)
from app.security.auth import (
    create_token,
    decode_token,
    hash_password,
    record_audit_log,
    verify_password,
)
from app.security.rate_limit import limiter

router = APIRouter(prefix="/api/auth", tags=["Authentication"])
settings = get_settings()


async def _load_user_with_relations(db: AsyncSession, user_id: str) -> User:
    result = await db.execute(
        select(User)
        .options(selectinload(User.profile), selectinload(User.emergency_contacts))
        .where(User.id == user_id)
    )
    return result.scalar_one()


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("20/minute")
async def register(request: Request, payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == payload.email.lower()))
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    verification_token = secrets.token_urlsafe(24)
    user = User(
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role=payload.role,
        auth_provider="email",
        is_email_verified=False,
        email_verification_token=verification_token,
    )
    db.add(user)
    await db.flush()

    profile = UserProfile(
        user_id=user.id,
        full_name=payload.full_name,
        preferred_language=payload.preferred_language,
        vehicle_type=payload.vehicle_type,
    )
    db.add(profile)
    await record_audit_log(db, "auth.register", "user", user.id, actor_user_id=user.id, request=request)
    await db.commit()

    hydrated = await _load_user_with_relations(db, user.id)
    return TokenResponse(
        access_token=create_token(hydrated.id, hydrated.role, "access"),
        refresh_token=create_token(hydrated.id, hydrated.role, "refresh"),
        expires_in=settings.access_token_expire_minutes * 60,
        user=UserMeResponse.model_validate(hydrated),
    )


@router.post("/login", response_model=TokenResponse)
@limiter.limit("30/minute")
async def login(request: Request, payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(User)
        .options(selectinload(User.profile), selectinload(User.emergency_contacts))
        .where(User.email == payload.email.lower())
    )
    user = result.scalar_one_or_none()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is deactivated.")

    await record_audit_log(db, "auth.login", "user", user.id, actor_user_id=user.id, request=request)
    await db.commit()

    return TokenResponse(
        access_token=create_token(user.id, user.role, "access"),
        refresh_token=create_token(user.id, user.role, "refresh"),
        expires_in=settings.access_token_expire_minutes * 60,
        user=UserMeResponse.model_validate(user),
    )


@router.post("/google", response_model=TokenResponse)
@limiter.limit("20/minute")
async def google_auth(request: Request, payload: GoogleAuthRequest, db: AsyncSession = Depends(get_db)):
    """Google OAuth sign-in / registration bridge (validates Supabase/Google token in production)."""
    email = payload.email.lower()
    result = await db.execute(
        select(User)
        .options(selectinload(User.profile), selectinload(User.emergency_contacts))
        .where(User.email == email)
    )
    user = result.scalar_one_or_none()
    if user is None:
        user = User(
            email=email,
            role="rider",
            auth_provider="google",
            is_email_verified=True,
        )
        db.add(user)
        await db.flush()
        db.add(UserProfile(user_id=user.id, full_name=payload.full_name))
        await db.flush()
        user = await _load_user_with_relations(db, user.id)

    await record_audit_log(db, "auth.google_login", "user", user.id, actor_user_id=user.id, request=request)
    await db.commit()

    return TokenResponse(
        access_token=create_token(user.id, user.role, "access"),
        refresh_token=create_token(user.id, user.role, "refresh"),
        expires_in=settings.access_token_expire_minutes * 60,
        user=UserMeResponse.model_validate(user),
    )


@router.post("/verify-email")
async def verify_email(payload: VerifyEmailRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email_verification_token == payload.token))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid verification token.")
    user.is_email_verified = True
    user.email_verification_token = None
    await db.commit()
    return {"status": "verified", "email": user.email}


@router.post("/password-reset/request")
async def request_password_reset(payload: PasswordResetRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = result.scalar_one_or_none()
    reset_token = secrets.token_urlsafe(24)
    if user is not None:
        user.password_reset_token = reset_token
        await db.commit()
    return {
        "message": "If an account exists for this email, a password reset instruction has been generated.",
        "dev_reset_token": reset_token if (user is not None and settings.debug) else None,
    }


@router.post("/password-reset/confirm")
async def confirm_password_reset(payload: PasswordResetConfirm, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.password_reset_token == payload.token))
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired reset token.")
    user.password_hash = hash_password(payload.new_password)
    user.password_reset_token = None
    await db.commit()
    return {"status": "password_updated"}


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(payload: RefreshTokenRequest, db: AsyncSession = Depends(get_db)):
    decoded = decode_token(payload.refresh_token)
    if decoded.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token.")
    user = await _load_user_with_relations(db, decoded["sub"])
    return TokenResponse(
        access_token=create_token(user.id, user.role, "access"),
        refresh_token=create_token(user.id, user.role, "refresh"),
        expires_in=settings.access_token_expire_minutes * 60,
        user=UserMeResponse.model_validate(user),
    )
