"""Pydantic v2 request and response schemas for StrapCheck AI."""

from datetime import datetime
from typing import Any, Literal, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field


# --- Auth & Users ---

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=150)
    role: Literal["rider", "fleet_manager"] = "rider"
    preferred_language: Literal["en", "hi", "bn", "ta", "te", "mr"] = "en"
    vehicle_type: Literal["motorcycle", "scooter", "moped", "electric_two_wheeler"] = "motorcycle"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class GoogleAuthRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=150)
    id_token: Optional[str] = None


class VerifyEmailRequest(BaseModel):
    token: str


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: "UserMeResponse"


class EmergencyContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=32)
    relationship_label: str = Field(min_length=2, max_length=64)
    is_primary: bool = False


class EmergencyContactOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    phone: str
    relationship_label: str
    is_primary: bool


class UserProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    full_name: str
    avatar_url: Optional[str] = None
    preferred_language: str
    vehicle_type: str
    notify_pre_ride: bool
    notify_sos_alerts: bool
    notify_device_battery: bool


class UserMeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    role: str
    auth_provider: str
    is_email_verified: bool
    is_active: bool
    consent_camera_processing: bool
    consent_location_sharing: bool
    consent_fleet_monitoring: bool
    created_at: datetime
    profile: Optional[UserProfileOut] = None
    emergency_contacts: list[EmergencyContactOut] = []


class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    avatar_url: Optional[str] = None
    preferred_language: Optional[Literal["en", "hi", "bn", "ta", "te", "mr"]] = None
    vehicle_type: Optional[Literal["motorcycle", "scooter", "moped", "electric_two_wheeler"]] = None
    notify_pre_ride: Optional[bool] = None
    notify_sos_alerts: Optional[bool] = None
    notify_device_battery: Optional[bool] = None
    consent_camera_processing: Optional[bool] = None
    consent_location_sharing: Optional[bool] = None
    consent_fleet_monitoring: Optional[bool] = None


# --- AI Safety Scan & Verification ---

HelmetClass = Literal["Helmet detected", "Helmet not detected"]
StrapClass = Literal[
    "Strap appears fastened",
    "Strap appears unfastened",
    "Strap not visible",
    "Verification uncertain",
]


class DetectionBox(BaseModel):
    subject_role: Literal["rider", "passenger"]
    x: float
    y: float
    width: float
    height: float
    helmet_class: HelmetClass
    strap_class: StrapClass
    helmet_confidence: float
    strap_confidence: float


class SafetyScanRequest(BaseModel):
    demo_scenario: Optional[
        Literal[
            "compliant_rider",
            "unfastened_strap",
            "no_helmet",
            "low_light_uncertain",
            "rider_and_passenger_compliant",
            "passenger_missing_helmet",
        ]
    ] = None
    passenger_expected: bool = False
    lighting_lux_estimate: Optional[float] = None
    device_buckle_closed: Optional[bool] = None


class SafetyScanResponse(BaseModel):
    scan_id: str
    inference_mode: Literal["onnx", "pytorch", "demo"]
    model_version: str
    is_demo_mode: bool
    lighting_quality: Literal["good", "fair", "poor"]
    guidance_message: str
    safety_disclaimer: str
    requires_manual_inspection: bool
    inference_latency_ms: float
    detections: list[DetectionBox]


class SafetyVerifyRequest(BaseModel):
    rider_helmet_status: Literal["detected", "not_detected", "uncertain", "pending"]
    rider_strap_status: Literal["appears_fastened", "appears_unfastened", "not_visible", "uncertain", "pending"]
    manual_fit_inspected: bool = False
    passenger_present: bool = False
    passenger_helmet_status: Literal["detected", "not_detected", "uncertain", "not_applicable", "pending"] = "not_applicable"
    passenger_strap_status: Literal["appears_fastened", "appears_unfastened", "not_visible", "uncertain", "not_applicable", "pending"] = "not_applicable"
    vehicle_condition_checked: bool = False
    emergency_contact_ready: bool = False
    device_id: Optional[str] = None
    is_demo_mode: bool = True
    notes: Optional[str] = None


class SafetyCheckOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    rider_helmet_status: str
    rider_strap_status: str
    manual_fit_inspected: bool
    passenger_present: bool
    passenger_helmet_status: str
    passenger_strap_status: str
    vehicle_condition_checked: bool
    emergency_contact_ready: bool
    safety_score: int
    outcome: Literal["checks_completed", "attention_required", "unable_to_verify"]
    is_demo_mode: bool
    notes: Optional[str] = None
    guidance_items: list[str] = []
    advisory_notice: str = (
        "StrapCheck assists pre-ride helmet and visible strap checks. "
        "It cannot certify helmet safety standards, strap tension, or guarantee ride safety."
    )
    created_at: datetime


# --- Rides ---

class RideStartRequest(BaseModel):
    safety_check_id: Optional[str] = None
    passenger_onboard: bool = False
    start_lat: Optional[float] = None
    start_lng: Optional[float] = None
    location_consent: bool = False


class RideEndRequest(BaseModel):
    ride_id: str
    distance_km: Optional[float] = Field(default=None, ge=0, le=2000)
    end_lat: Optional[float] = None
    end_lng: Optional[float] = None
    route_points: Optional[list[dict[str, float]]] = None


class RideOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    safety_check_id: Optional[str] = None
    status: str
    start_time: datetime
    end_time: Optional[datetime] = None
    duration_seconds: int
    distance_km: float
    start_lat: Optional[float] = None
    start_lng: Optional[float] = None
    end_lat: Optional[float] = None
    end_lng: Optional[float] = None
    route_points: list[Any] = []
    passenger_onboard: bool


# --- IoT Devices ---

class DevicePairRequest(BaseModel):
    device_uid: str = Field(min_length=4, max_length=64)
    device_name: str = Field(min_length=2, max_length=100)
    protocol: Literal["BLE", "MQTT"] = "BLE"
    firmware_version: str = "1.2.0"
    is_simulated: bool = True


class TelemetryPayload(BaseModel):
    buckle_closed: bool
    strap_tension_n: Optional[float] = Field(default=None, ge=0, le=500)
    battery_percent: int = Field(ge=0, le=100)
    accel_g: Optional[float] = Field(default=1.0, ge=0, le=50)


class IoTDeviceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    device_uid: str
    device_name: str
    protocol: str
    firmware_version: str
    battery_percent: int
    connection_status: str
    is_simulated: bool
    last_heartbeat_at: Optional[datetime] = None
    latest_reading: Optional[dict[str, Any]] = None


# --- Emergency SOS ---

class EmergencySOSRequest(BaseModel):
    trigger_type: Literal["manual_sos", "possible_crash_sensor"] = "manual_sos"
    ride_id: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    impact_g_force: Optional[float] = None
    location_consent: bool = False


class EmergencyEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    trigger_type: str
    status: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    impact_g_force: Optional[float] = None
    alert_message: Optional[str] = None
    contacts_notified: list[Any] = []
    disclaimer: str = (
        "Automated sensor alerts indicate a possible crash event, not a confirmed accident. "
        "No direct emergency service dispatch integration is active; please dial 112 in India for urgent help."
    )
    created_at: datetime
    resolved_at: Optional[datetime] = None


# --- Analytics ---

class TrendPoint(BaseModel):
    date: str
    total_checks: int
    completed_checks: int
    compliance_rate: float


class AnalyticsSummaryOut(BaseModel):
    total_checks: int
    helmet_compliance_rate: float
    strap_verification_rate: float
    uncertain_detection_rate: float
    passenger_compliance_rate: float
    connected_device_reliability: float
    average_safety_score: float
    trends: list[TrendPoint]
    recent_checks: list[SafetyCheckOut]


# --- Fleet ---

class FleetRiderRegisterRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=150)
    monitoring_consent_granted: bool = True
    assigned_device_id: Optional[str] = None


class FleetRiderOut(BaseModel):
    rider_id: str
    full_name: str
    email: str
    monitoring_consent_granted: bool
    training_completed: bool
    assigned_device_name: Optional[str] = None
    total_checks: int
    compliance_rate: float
    last_check_outcome: Optional[str] = None
    last_check_at: Optional[datetime] = None


class FleetOverviewOut(BaseModel):
    fleet_name: str
    organization_code: str
    total_riders: int
    consented_riders: int
    average_compliance_rate: float
    riders: list[FleetRiderOut]


# --- Academy ---

class QuizSubmissionRequest(BaseModel):
    answers: list[int]


class QuizResultOut(BaseModel):
    module_id: str
    score_percent: int
    passed: bool
    certificate_code: Optional[str] = None
    educational_disclaimer: str = (
        "This educational certificate confirms completion of a StrapCheck Safety Academy module "
        "and is not an official driving license or government safety certification."
    )


# --- Feedback & Admin ---

class FeedbackCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    category: Literal["general", "bug", "safety_suggestion", "privacy_request", "fleet_inquiry"] = "general"
    message: str = Field(min_length=10, max_length=2000)


class RoleUpdateRequest(BaseModel):
    role: Literal["rider", "fleet_manager", "admin"]
