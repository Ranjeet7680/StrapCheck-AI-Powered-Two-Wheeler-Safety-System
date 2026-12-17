"""FastAPI main application entrypoint for StrapCheck AI."""

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded

from app.api import (
    academy,
    admin,
    analytics,
    auth,
    devices,
    emergency,
    feedback,
    fleet,
    rides,
    safety,
    users,
    ws,
)
from app.config import get_settings
from app.database import AsyncSessionLocal, init_db
from app.security.rate_limit import limiter
from app.services.seed_service import seed_initial_data

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await init_db()
    async with AsyncSessionLocal() as session:
        await seed_initial_data(session)
    yield


app = FastAPI(
    title="StrapCheck AI API",
    description=(
        "Intelligent Two-Wheeler Helmet & Chin Strap Pre-Ride Verification Platform. "
        "Developed by Ranjeet Kumar."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

app.state.limiter = limiter

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        content={"detail": "Too many requests. Please slow down and try again shortly."},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected internal error occurred."},
    )


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok", "service": "strapcheck-ai-backend", "version": "1.0.0"}


app.include_router(auth.router)
app.include_router(users.router)
app.include_router(safety.router)
app.include_router(rides.router)
app.include_router(devices.router)
app.include_router(emergency.router)
app.include_router(analytics.router)
app.include_router(fleet.router)
app.include_router(academy.router)
app.include_router(admin.router)
app.include_router(feedback.router)
app.include_router(ws.router)
