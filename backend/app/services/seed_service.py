"""Database seed initializer for Safety Academy modules and demo accounts."""

from datetime import datetime, timedelta, timezone
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities import (
    EmergencyContact,
    Fleet,
    FleetMember,
    IoTDevice,
    LearningModule,
    SafetyCheck,
    SensorReading,
    User,
    UserProfile,
)
from app.security.auth import hash_password


SEED_MODULES = [
    {
        "id": "11111111-1111-1111-1111-111111111101",
        "slug": "helmet-fitting-guide",
        "title": "Proper Helmet Fitting & Sizing Guide",
        "category": "helmet_fit",
        "duration_minutes": 5,
        "summary": "Learn how to measure head circumference, verify crown contact, and eliminate dangerous helmet roll-off.",
        "content_markdown": (
            "## Why Helmet Fit Matters\n"
            "A loose helmet can rotate or detach during an impact.\n\n"
            "### 3-Point Fit Inspection\n"
            "1. **Level Position**: The front rim should sit ~2 cm above your eyebrows.\n"
            "2. **Snug Cheek Pads**: Pads should press gently without pinching.\n"
            "3. **Roll-Off Test**: With the strap fastened, try rotating the helmet forward; it should not slip past your brow."
        ),
        "quiz_json": [
            {
                "id": "q1",
                "question": "Where should the front brow of a properly fitted helmet sit?",
                "options": [
                    "Roughly 2 cm above the eyebrows",
                    "Resting on the nose bridge",
                    "Tilted back past the hairline",
                ],
                "correctIndex": 0,
            },
            {
                "id": "q2",
                "question": "What should happen when you perform a roll-off test with the strap fastened?",
                "options": [
                    "The helmet lifts off easily",
                    "The helmet stays secure and moves the scalp slightly",
                    "The chin strap opens automatically",
                ],
                "correctIndex": 1,
            },
        ],
        "sort_order": 1,
    },
    {
        "id": "11111111-1111-1111-1111-111111111102",
        "slug": "chin-strap-fastening",
        "title": "Chin Strap Fastening & Two-Finger Rule",
        "category": "chin_strap",
        "duration_minutes": 4,
        "summary": "Understand D-ring and micrometric buckle fastening and how to verify strap tension manually.",
        "content_markdown": (
            "## The Two-Finger Tension Rule\n"
            "Visual checks alone cannot confirm strap tension—always perform a physical check.\n\n"
            "### Steps\n"
            "1. Route D-rings or click the micrometric buckle firmly until it locks.\n"
            "2. Slide two fingers flat between the strap and your chin.\n"
            "3. You should feel snug resistance—never loose slack, never choking pressure."
        ),
        "quiz_json": [
            {
                "id": "q1",
                "question": "How many fingers should fit snugly between a properly fastened chin strap and your chin?",
                "options": ["Two fingers flat", "Four fingers stacked", "None at all"],
                "correctIndex": 0,
            },
            {
                "id": "q2",
                "question": "Can a camera detect exact strap tension?",
                "options": [
                    "Yes, cameras measure Newton tension",
                    "No, physical manual inspection is always required",
                    "Only at night",
                ],
                "correctIndex": 1,
            },
        ],
        "sort_order": 2,
    },
    {
        "id": "11111111-1111-1111-1111-111111111103",
        "slug": "passenger-pillion-safety",
        "title": "Pillion Passenger Helmet & Mounting Safety",
        "category": "passenger_safety",
        "duration_minutes": 5,
        "summary": "Ensure your pillion rider wears a certified, strapped helmet and maintains safe balance.",
        "content_markdown": (
            "## Protecting Your Pillion Rider\n"
            "Both rider and passenger share equal exposure in traffic.\n\n"
            "### Pre-Ride Pillion Checklist\n"
            "- Verify a properly sized helmet for the passenger.\n"
            "- Confirm passenger chin strap fastening.\n"
            "- Ensure passenger feet rest firmly on footpegs before moving."
        ),
        "quiz_json": [
            {
                "id": "q1",
                "question": "When should a pillion passenger fasten their chin strap?",
                "options": [
                    "Before the motorcycle starts moving",
                    "Only on highways",
                    "After reaching 40 km/h",
                ],
                "correctIndex": 0,
            }
        ],
        "sort_order": 3,
    },
    {
        "id": "11111111-1111-1111-1111-111111111104",
        "slug": "defensive-two-wheeler-riding",
        "title": "Defensive Two-Wheeler Riding & Blind Spots",
        "category": "defensive_riding",
        "duration_minutes": 6,
        "summary": "Anticipate hazards, stay visible outside heavy vehicle blind spots, and maintain safe braking margins.",
        "content_markdown": (
            "## Defensive Positioning\n"
            "- Avoid lingering in truck and bus blind spots.\n"
            "- Keep a minimum 2–3 second following distance in dry weather and 4+ seconds in rain.\n"
            "- Scan intersections before entering even on a green signal."
        ),
        "quiz_json": [
            {
                "id": "q1",
                "question": "What following distance is recommended in wet weather?",
                "options": ["1 second", "4 or more seconds", "Half a bike length"],
                "correctIndex": 1,
            }
        ],
        "sort_order": 4,
    },
    {
        "id": "11111111-1111-1111-1111-111111111105",
        "slug": "emergency-response-112",
        "title": "Post-Crash Emergency Response & India 112",
        "category": "emergency_response",
        "duration_minutes": 5,
        "summary": "Know what to do first at an accident scene, how to call 112, and why not to remove an injured rider helmet unnecessarily.",
        "content_markdown": (
            "## First Response Basics\n"
            "1. **Secure the Scene**: Move to a safe side if possible and turn on hazard indicators.\n"
            "2. **Call 112**: India's unified emergency response number connects Police, Ambulance, and Fire.\n"
            "3. **Helmet Rule**: Do not remove an injured rider's helmet unless trained or required for airway access."
        ),
        "quiz_json": [
            {
                "id": "q1",
                "question": "What is India's unified emergency helpline number?",
                "options": ["112", "999", "411"],
                "correctIndex": 0,
            }
        ],
        "sort_order": 5,
    },
]


async def seed_initial_data(db: AsyncSession) -> None:
    """Idempotently seed learning modules and demonstration accounts."""
    for mod in SEED_MODULES:
        existing = await db.execute(select(LearningModule).where(LearningModule.slug == mod["slug"]))
        if existing.scalar_one_or_none() is None:
            db.add(LearningModule(**mod))

    # Seed demonstration users only if no users exist
    existing_users = await db.execute(select(User).limit(1))
    if existing_users.scalar_one_or_none() is None:
        now = datetime.now(timezone.utc)
        rider = User(
            id="22222222-2222-2222-2222-222222222201",
            email="rider@strapcheck.demo",
            password_hash=hash_password("StrapCheckDemo123!"),
            role="rider",
            is_email_verified=True,
            consent_camera_processing=True,
            consent_location_sharing=True,
            consent_fleet_monitoring=True,
        )
        fleet_mgr = User(
            id="22222222-2222-2222-2222-222222222202",
            email="fleet@strapcheck.demo",
            password_hash=hash_password("StrapCheckDemo123!"),
            role="fleet_manager",
            is_email_verified=True,
            consent_camera_processing=True,
            consent_location_sharing=True,
        )
        admin = User(
            id="22222222-2222-2222-2222-222222222203",
            email="admin@strapcheck.demo",
            password_hash=hash_password("StrapCheckDemo123!"),
            role="admin",
            is_email_verified=True,
            consent_camera_processing=True,
        )
        db.add_all([rider, fleet_mgr, admin])
        await db.flush()

        db.add_all([
            UserProfile(user_id=rider.id, full_name="Aarav Sharma (Demo Rider)", preferred_language="en", vehicle_type="motorcycle"),
            UserProfile(user_id=fleet_mgr.id, full_name="Priya Nair (Demo Fleet Manager)", preferred_language="en", vehicle_type="scooter"),
            UserProfile(user_id=admin.id, full_name="Ranjeet Kumar (Admin)", preferred_language="en", vehicle_type="motorcycle"),
        ])

        db.add(
            EmergencyContact(
                user_id=rider.id,
                name="Meera Sharma",
                phone="+91-9876543210",
                relationship_label="Family",
                is_primary=True,
            )
        )

        sim_device = IoTDevice(
            id="33333333-3333-3333-3333-333333333301",
            user_id=rider.id,
            device_uid="ESP32-STRAP-SIM-01",
            device_name="StrapCheck Smart Buckle (Simulated ESP32)",
            protocol="BLE",
            firmware_version="1.2.0-sim",
            battery_percent=88,
            connection_status="simulated",
            is_simulated=True,
            last_heartbeat_at=now,
        )
        db.add(sim_device)
        await db.flush()

        db.add(
            SensorReading(
                device_id=sim_device.id,
                buckle_closed=True,
                strap_tension_n=14.2,
                battery_percent=88,
                accel_g=1.0,
                recorded_at=now,
            )
        )

        # Sample pre-ride safety check history for real analytics rendering
        for idx, (score, outcome, strap) in enumerate([
            (100, "checks_completed", "appears_fastened"),
            (85, "unable_to_verify", "uncertain"),
            (100, "checks_completed", "appears_fastened"),
            (45, "attention_required", "appears_unfastened"),
            (100, "checks_completed", "appears_fastened"),
        ]):
            db.add(
                SafetyCheck(
                    user_id=rider.id,
                    device_id=sim_device.id,
                    rider_helmet_status="detected",
                    rider_strap_status=strap,
                    manual_fit_inspected=(outcome == "checks_completed"),
                    passenger_present=False,
                    vehicle_condition_checked=True,
                    emergency_contact_ready=True,
                    safety_score=score,
                    outcome=outcome,
                    is_demo_mode=True,
                    created_at=now - timedelta(days=idx),
                )
            )

        fleet = Fleet(
            id="44444444-4444-4444-4444-444444444401",
            manager_id=fleet_mgr.id,
            name="MetroSafe Demo Two-Wheeler Fleet",
            organization_code="METROSAVE-DEMO",
            city="Bengaluru",
        )
        db.add(fleet)
        await db.flush()

        db.add(
            FleetMember(
                fleet_id=fleet.id,
                rider_id=rider.id,
                assigned_device_id=sim_device.id,
                monitoring_consent_granted=True,
                training_completed=True,
            )
        )

    await db.commit()
