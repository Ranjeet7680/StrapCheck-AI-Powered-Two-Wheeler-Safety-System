-- StrapCheck AI - Initial PostgreSQL Schema Migration
-- Migration: 001_initial_schema.sql
-- Supports PostgreSQL / Supabase with UUID primary keys, foreign keys, indexes, and RLS policies.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    role VARCHAR(32) NOT NULL DEFAULT 'rider' CHECK (role IN ('rider', 'fleet_manager', 'admin')),
    auth_provider VARCHAR(32) NOT NULL DEFAULT 'email' CHECK (auth_provider IN ('email', 'google')),
    is_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    consent_camera_processing BOOLEAN NOT NULL DEFAULT FALSE,
    consent_location_sharing BOOLEAN NOT NULL DEFAULT FALSE,
    consent_fleet_monitoring BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- 2. User Profiles
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    avatar_url TEXT,
    preferred_language VARCHAR(16) NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'hi', 'bn', 'ta', 'te', 'mr')),
    vehicle_type VARCHAR(64) NOT NULL DEFAULT 'motorcycle',
    notify_pre_ride BOOLEAN NOT NULL DEFAULT TRUE,
    notify_sos_alerts BOOLEAN NOT NULL DEFAULT TRUE,
    notify_device_battery BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Vehicles
CREATE TABLE IF NOT EXISTS vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vehicle_type VARCHAR(64) NOT NULL CHECK (vehicle_type IN ('motorcycle', 'scooter', 'moped', 'electric_two_wheeler')),
    make_model VARCHAR(120) NOT NULL,
    registration_number VARCHAR(32),
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vehicles_user_id ON vehicles(user_id);

-- 4. Emergency Contacts
CREATE TABLE IF NOT EXISTS emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    relationship VARCHAR(64) NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_emergency_contacts_user_id ON emergency_contacts(user_id);

-- 5. Helmets
CREATE TABLE IF NOT EXISTS helmets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label VARCHAR(100) NOT NULL,
    certification_standard VARCHAR(64) DEFAULT 'ISI / ECE',
    helmet_type VARCHAR(64) NOT NULL DEFAULT 'full_face',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_helmets_user_id ON helmets(user_id);

-- 6. IoT Devices
CREATE TABLE IF NOT EXISTS iot_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    helmet_id UUID REFERENCES helmets(id) ON DELETE SET NULL,
    device_uid VARCHAR(64) NOT NULL UNIQUE,
    device_name VARCHAR(100) NOT NULL,
    protocol VARCHAR(16) NOT NULL DEFAULT 'BLE' CHECK (protocol IN ('BLE', 'MQTT')),
    firmware_version VARCHAR(32) NOT NULL DEFAULT '1.0.0',
    battery_percent INTEGER NOT NULL DEFAULT 100 CHECK (battery_percent BETWEEN 0 AND 100),
    connection_status VARCHAR(32) NOT NULL DEFAULT 'disconnected' CHECK (connection_status IN ('connected', 'disconnected', 'simulated')),
    is_simulated BOOLEAN NOT NULL DEFAULT FALSE,
    last_heartbeat_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_iot_devices_user_id ON iot_devices(user_id);
CREATE INDEX idx_iot_devices_uid ON iot_devices(device_uid);

-- 7. Sensor Readings
CREATE TABLE IF NOT EXISTS sensor_readings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_id UUID NOT NULL REFERENCES iot_devices(id) ON DELETE CASCADE,
    buckle_closed BOOLEAN NOT NULL DEFAULT FALSE,
    strap_tension_n NUMERIC(6, 2),
    battery_percent INTEGER CHECK (battery_percent BETWEEN 0 AND 100),
    accel_g NUMERIC(6, 3),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sensor_readings_device_time ON sensor_readings(device_id, recorded_at DESC);

-- 8. Safety Checks
CREATE TABLE IF NOT EXISTS safety_checks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
    device_id UUID REFERENCES iot_devices(id) ON DELETE SET NULL,
    rider_helmet_status VARCHAR(32) NOT NULL DEFAULT 'pending',
    rider_strap_status VARCHAR(32) NOT NULL DEFAULT 'pending',
    manual_fit_inspected BOOLEAN NOT NULL DEFAULT FALSE,
    passenger_present BOOLEAN NOT NULL DEFAULT FALSE,
    passenger_helmet_status VARCHAR(32) NOT NULL DEFAULT 'not_applicable',
    passenger_strap_status VARCHAR(32) NOT NULL DEFAULT 'not_applicable',
    vehicle_condition_checked BOOLEAN NOT NULL DEFAULT FALSE,
    emergency_contact_ready BOOLEAN NOT NULL DEFAULT FALSE,
    safety_score INTEGER NOT NULL DEFAULT 0 CHECK (safety_score BETWEEN 0 AND 100),
    outcome VARCHAR(32) NOT NULL DEFAULT 'unable_to_verify' CHECK (outcome IN ('checks_completed', 'attention_required', 'unable_to_verify')),
    is_demo_mode BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_safety_checks_user_time ON safety_checks(user_id, created_at DESC);
CREATE INDEX idx_safety_checks_outcome ON safety_checks(outcome);

-- 9. Detection Results
CREATE TABLE IF NOT EXISTS detection_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    safety_check_id UUID REFERENCES safety_checks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    model_version VARCHAR(64) NOT NULL,
    inference_mode VARCHAR(32) NOT NULL DEFAULT 'demo' CHECK (inference_mode IN ('onnx', 'pytorch', 'demo')),
    subject_role VARCHAR(32) NOT NULL DEFAULT 'rider' CHECK (subject_role IN ('rider', 'passenger')),
    helmet_class VARCHAR(64) NOT NULL,
    strap_class VARCHAR(64) NOT NULL,
    helmet_confidence NUMERIC(5, 4) NOT NULL,
    strap_confidence NUMERIC(5, 4) NOT NULL,
    lighting_quality VARCHAR(32) NOT NULL DEFAULT 'good',
    bbox_json JSONB,
    inference_latency_ms NUMERIC(8, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_detection_results_user_time ON detection_results(user_id, created_at DESC);

-- 10. Rides
CREATE TABLE IF NOT EXISTS rides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    safety_check_id UUID REFERENCES safety_checks(id) ON DELETE SET NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
    start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    end_time TIMESTAMPTZ,
    duration_seconds INTEGER DEFAULT 0,
    distance_km NUMERIC(8, 2) DEFAULT 0,
    start_lat NUMERIC(10, 6),
    start_lng NUMERIC(10, 6),
    end_lat NUMERIC(10, 6),
    end_lng NUMERIC(10, 6),
    route_points JSONB DEFAULT '[]'::jsonb,
    passenger_onboard BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rides_user_time ON rides(user_id, start_time DESC);

-- 11. Emergency Events
CREATE TABLE IF NOT EXISTS emergency_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ride_id UUID REFERENCES rides(id) ON DELETE SET NULL,
    trigger_type VARCHAR(32) NOT NULL CHECK (trigger_type IN ('manual_sos', 'possible_crash_sensor')),
    status VARCHAR(32) NOT NULL DEFAULT 'countdown' CHECK (status IN ('countdown', 'cancelled', 'alert_sent', 'resolved')),
    latitude NUMERIC(10, 6),
    longitude NUMERIC(10, 6),
    impact_g_force NUMERIC(6, 2),
    alert_message TEXT,
    contacts_notified JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

CREATE INDEX idx_emergency_events_user_time ON emergency_events(user_id, created_at DESC);

-- 12. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(32) NOT NULL DEFAULT 'safety',
    title VARCHAR(160) NOT NULL,
    body TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read, created_at DESC);

-- 13. Fleets
CREATE TABLE IF NOT EXISTS fleets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    manager_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    organization_code VARCHAR(32) NOT NULL UNIQUE,
    city VARCHAR(80),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Fleet Members
CREATE TABLE IF NOT EXISTS fleet_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fleet_id UUID NOT NULL REFERENCES fleets(id) ON DELETE CASCADE,
    rider_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_device_id UUID REFERENCES iot_devices(id) ON DELETE SET NULL,
    monitoring_consent_granted BOOLEAN NOT NULL DEFAULT FALSE,
    training_completed BOOLEAN NOT NULL DEFAULT FALSE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(fleet_id, rider_id)
);

-- 15. Learning Modules
CREATE TABLE IF NOT EXISTS learning_modules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(80) NOT NULL UNIQUE,
    title VARCHAR(160) NOT NULL,
    category VARCHAR(64) NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 5,
    summary TEXT NOT NULL,
    content_markdown TEXT NOT NULL,
    quiz_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Quiz Results
CREATE TABLE IF NOT EXISTS quiz_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    module_id UUID NOT NULL REFERENCES learning_modules(id) ON DELETE CASCADE,
    score_percent INTEGER NOT NULL CHECK (score_percent BETWEEN 0 AND 100),
    passed BOOLEAN NOT NULL DEFAULT FALSE,
    certificate_code VARCHAR(64),
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_quiz_results_user ON quiz_results(user_id);

-- 17. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(64) NOT NULL,
    resource_id VARCHAR(64),
    ip_address VARCHAR(64),
    metadata_json JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_time ON audit_logs(created_at DESC);

-- 18. User Feedback
CREATE TABLE IF NOT EXISTS user_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL,
    category VARCHAR(64) NOT NULL DEFAULT 'general',
    message TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Row-Level Security (RLS) Baseline for Supabase / PostgreSQL
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE safety_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY user_profiles_owner_policy ON user_profiles
    USING (user_id = current_setting('app.current_user_id', true)::uuid);

CREATE POLICY safety_checks_owner_policy ON safety_checks
    USING (user_id = current_setting('app.current_user_id', true)::uuid);

CREATE POLICY rides_owner_policy ON rides
    USING (user_id = current_setting('app.current_user_id', true)::uuid);
