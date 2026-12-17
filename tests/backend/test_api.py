"""Comprehensive FastAPI integration tests covering auth, RBAC, safety checks, IoT, SOS, rides, analytics, and academy."""

from io import BytesIO
import os
from pathlib import Path
import sys
import tempfile
from PIL import Image
import pytest
from fastapi.testclient import TestClient

# Configure isolated temporary test database before importing app
TEST_DB_PATH = Path(tempfile.gettempdir()) / "strapcheck_pytest.db"
if TEST_DB_PATH.exists():
    TEST_DB_PATH.unlink()

os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{TEST_DB_PATH.as_posix()}"
os.environ["AI_MODEL_MODE"] = "demo"

BACKEND_DIR = Path(__file__).resolve().parents[2] / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c
    if TEST_DB_PATH.exists():
        try:
            TEST_DB_PATH.unlink()
        except OSError:
            pass


def _auth_header(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_health_check(client: TestClient):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_register_login_and_profile_update(client: TestClient):
    reg = client.post(
        "/api/auth/register",
        json={
            "email": "test.rider@example.com",
            "password": "StrongPassword123!",
            "full_name": "Test Rider",
            "role": "rider",
            "preferred_language": "hi",
            "vehicle_type": "scooter",
        },
    )
    assert reg.status_code == 201
    data = reg.json()
    token = data["access_token"]
    assert data["user"]["email"] == "test.rider@example.com"
    assert data["user"]["profile"]["preferred_language"] == "hi"

    # Duplicate email must fail with 409
    dup = client.post(
        "/api/auth/register",
        json={
            "email": "test.rider@example.com",
            "password": "StrongPassword123!",
            "full_name": "Duplicate",
        },
    )
    assert dup.status_code == 409

    # Login
    login = client.post(
        "/api/auth/login",
        json={"email": "test.rider@example.com", "password": "StrongPassword123!"},
    )
    assert login.status_code == 200

    # Update profile & consents
    patch = client.patch(
        "/api/users/me",
        headers=_auth_header(token),
        json={"consent_camera_processing": True, "consent_location_sharing": True},
    )
    assert patch.status_code == 200
    assert patch.json()["consent_camera_processing"] is True


def test_rbac_authorization_boundaries(client: TestClient):
    rider_login = client.post(
        "/api/auth/login",
        json={"email": "rider@strapcheck.demo", "password": "StrapCheckDemo123!"},
    )
    assert rider_login.status_code == 200
    rider_token = rider_login.json()["access_token"]

    # Rider cannot access fleet or admin portals
    assert client.get("/api/fleet/riders", headers=_auth_header(rider_token)).status_code == 403
    assert client.get("/api/admin/system-health", headers=_auth_header(rider_token)).status_code == 403

    # Fleet manager can access fleet, but not admin
    fleet_login = client.post(
        "/api/auth/login",
        json={"email": "fleet@strapcheck.demo", "password": "StrapCheckDemo123!"},
    )
    fleet_token = fleet_login.json()["access_token"]
    assert client.get("/api/fleet/riders", headers=_auth_header(fleet_token)).status_code == 200
    assert client.get("/api/admin/system-health", headers=_auth_header(fleet_token)).status_code == 403

    # Admin can access admin console
    admin_login = client.post(
        "/api/auth/login",
        json={"email": "admin@strapcheck.demo", "password": "StrapCheckDemo123!"},
    )
    admin_token = admin_login.json()["access_token"]
    health = client.get("/api/admin/system-health", headers=_auth_header(admin_token))
    assert health.status_code == 200
    assert health.json()["status"] == "healthy"


def test_ai_scan_demo_and_image_upload_validation(client: TestClient):
    login = client.post(
        "/api/auth/login",
        json={"email": "rider@strapcheck.demo", "password": "StrapCheckDemo123!"},
    )
    token = login.json()["access_token"]

    # Uncertain low-light scenario
    uncertain = client.post(
        "/api/safety/scan",
        headers=_auth_header(token),
        json={"demo_scenario": "low_light_uncertain"},
    )
    assert uncertain.status_code == 200
    body = uncertain.json()
    assert body["is_demo_mode"] is True
    assert body["detections"][0]["strap_class"] == "Verification uncertain"

    # Valid PNG upload (dark frame triggers poor lighting check)
    img = Image.new("RGB", (64, 64), color=(15, 15, 15))
    buf = BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    upload = client.post(
        "/api/safety/scan",
        headers=_auth_header(token),
        files={"file": ("dark.png", buf.getvalue(), "image/png")},
    )
    assert upload.status_code == 200
    assert upload.json()["lighting_quality"] == "poor"

    # Invalid file upload rejected
    bad_upload = client.post(
        "/api/safety/scan",
        headers=_auth_header(token),
        files={"file": ("not_image.txt", b"hello world", "text/plain")},
    )
    assert bad_upload.status_code == 400


def test_safety_checklist_scoring_and_outcomes(client: TestClient):
    login = client.post(
        "/api/auth/login",
        json={"email": "rider@strapcheck.demo", "password": "StrapCheckDemo123!"},
    )
    token = login.json()["access_token"]

    # 1. Completed solo check -> 100, checks_completed
    ok = client.post(
        "/api/safety/verify",
        headers=_auth_header(token),
        json={
            "rider_helmet_status": "detected",
            "rider_strap_status": "appears_fastened",
            "manual_fit_inspected": True,
            "passenger_present": False,
            "vehicle_condition_checked": True,
            "emergency_contact_ready": True,
        },
    )
    assert ok.status_code == 201
    assert ok.json()["safety_score"] == 100
    assert ok.json()["outcome"] == "checks_completed"

    # 2. Unfastened strap -> attention_required
    unfastened = client.post(
        "/api/safety/verify",
        headers=_auth_header(token),
        json={
            "rider_helmet_status": "detected",
            "rider_strap_status": "appears_unfastened",
            "manual_fit_inspected": False,
            "passenger_present": False,
        },
    )
    assert unfastened.status_code == 201
    assert unfastened.json()["outcome"] == "attention_required"

    # 3. Uncertain strap or missing manual check -> unable_to_verify
    uncertain = client.post(
        "/api/safety/verify",
        headers=_auth_header(token),
        json={
            "rider_helmet_status": "detected",
            "rider_strap_status": "uncertain",
            "manual_fit_inspected": False,
            "passenger_present": False,
        },
    )
    assert uncertain.status_code == 201
    assert uncertain.json()["outcome"] == "unable_to_verify"


def test_iot_pairing_and_sos_cancellation(client: TestClient):
    login = client.post(
        "/api/auth/login",
        json={"email": "rider@strapcheck.demo", "password": "StrapCheckDemo123!"},
    )
    token = login.json()["access_token"]

    pair = client.post(
        "/api/devices/pair",
        headers=_auth_header(token),
        json={"device_uid": "ESP32-TEST-99", "device_name": "Pytest Buckle", "protocol": "BLE", "is_simulated": True},
    )
    assert pair.status_code == 201
    dev_id = pair.json()["id"]

    telem = client.post(
        f"/api/devices/{dev_id}/telemetry",
        headers=_auth_header(token),
        json={"buckle_closed": True, "strap_tension_n": 15.0, "battery_percent": 90, "accel_g": 1.1},
    )
    assert telem.status_code == 200
    assert telem.json()["latest_reading"]["buckle_closed"] is True

    # Unknown device returns 404
    missing = client.post(
        "/api/devices/nonexistent-id/telemetry",
        headers=_auth_header(token),
        json={"buckle_closed": True, "battery_percent": 90},
    )
    assert missing.status_code == 404

    # Emergency SOS countdown and cancel
    sos = client.post(
        "/api/emergency/sos",
        headers=_auth_header(token),
        json={"trigger_type": "possible_crash_sensor", "impact_g_force": 5.2, "location_consent": True, "latitude": 12.97, "longitude": 77.59},
    )
    assert sos.status_code == 201
    ev_id = sos.json()["id"]
    assert sos.json()["status"] == "countdown"

    cancelled = client.post(f"/api/emergency/sos/{ev_id}/cancel", headers=_auth_header(token))
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"

    # Confirming a cancelled SOS must fail
    confirm_after = client.post(f"/api/emergency/sos/{ev_id}/confirm", headers=_auth_header(token))
    assert confirm_after.status_code == 409


def test_rides_analytics_academy_and_feedback(client: TestClient):
    login = client.post(
        "/api/auth/login",
        json={"email": "rider@strapcheck.demo", "password": "StrapCheckDemo123!"},
    )
    token = login.json()["access_token"]

    ride_start = client.post(
        "/api/rides/start",
        headers=_auth_header(token),
        json={"passenger_onboard": True, "location_consent": True, "start_lat": 12.97, "start_lng": 77.59},
    )
    assert ride_start.status_code == 201
    ride_id = ride_start.json()["id"]

    ride_end = client.post(
        "/api/rides/end",
        headers=_auth_header(token),
        json={"ride_id": ride_id, "distance_km": 4.2},
    )
    assert ride_end.status_code == 200
    assert ride_end.json()["status"] == "completed"

    report = client.get(f"/api/rides/{ride_id}/report", headers=_auth_header(token))
    assert report.status_code == 200
    assert report.json()["platform"] == "StrapCheck AI"

    analytics = client.get("/api/analytics/summary", headers=_auth_header(token))
    assert analytics.status_code == 200
    assert analytics.json()["total_checks"] >= 1

    csv_res = client.get("/api/analytics/export", headers=_auth_header(token))
    assert csv_res.status_code == 200
    assert "rider_helmet_status" in csv_res.text

    modules = client.get("/api/academy/modules").json()
    assert len(modules) >= 5
    quiz = client.post(
        f"/api/academy/modules/{modules[0]['id']}/quiz",
        headers=_auth_header(token),
        json={"answers": [0, 1]},
    )
    assert quiz.status_code == 200
    assert quiz.json()["passed"] is True
    assert quiz.json()["certificate_code"].startswith("SC-EDU-")

    fb = client.post(
        "/api/feedback",
        json={
            "name": "Reviewer",
            "email": "reviewer@example.com",
            "category": "safety_suggestion",
            "message": "Great focus on chin strap fastening verification!",
        },
    )
    assert fb.status_code == 201
