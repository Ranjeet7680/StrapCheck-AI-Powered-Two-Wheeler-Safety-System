export type ThemeMode = "light" | "dark" | "system";
export type LanguageCode = "en" | "hi" | "bn" | "ta" | "te" | "mr";
export type UserRole = "rider" | "fleet_manager" | "admin";

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship_label: string;
  is_primary: boolean;
}

export interface UserProfile {
  full_name: string;
  avatar_url?: string | null;
  preferred_language: LanguageCode;
  vehicle_type: "motorcycle" | "scooter" | "moped" | "electric_two_wheeler";
  notify_pre_ride: boolean;
  notify_sos_alerts: boolean;
  notify_device_battery: boolean;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  auth_provider: string;
  is_email_verified: boolean;
  is_active: boolean;
  consent_camera_processing: boolean;
  consent_location_sharing: boolean;
  consent_fleet_monitoring: boolean;
  created_at: string;
  profile?: UserProfile | null;
  emergency_contacts: EmergencyContact[];
}

export interface DetectionBox {
  subject_role: "rider" | "passenger";
  x: number;
  y: number;
  width: number;
  height: number;
  helmet_class: "Helmet detected" | "Helmet not detected";
  strap_class:
    | "Strap appears fastened"
    | "Strap appears unfastened"
    | "Strap not visible"
    | "Verification uncertain";
  helmet_confidence: number;
  strap_confidence: number;
}

export interface SafetyScanResponse {
  scan_id: string;
  inference_mode: "onnx" | "pytorch" | "demo";
  model_version: string;
  is_demo_mode: boolean;
  lighting_quality: "good" | "fair" | "poor";
  guidance_message: string;
  safety_disclaimer: string;
  requires_manual_inspection: boolean;
  inference_latency_ms: number;
  detections: DetectionBox[];
}

export interface SafetyCheck {
  id: string;
  rider_helmet_status: string;
  rider_strap_status: string;
  manual_fit_inspected: boolean;
  passenger_present: boolean;
  passenger_helmet_status: string;
  passenger_strap_status: string;
  vehicle_condition_checked: boolean;
  emergency_contact_ready: boolean;
  safety_score: number;
  outcome: "checks_completed" | "attention_required" | "unable_to_verify";
  is_demo_mode: boolean;
  notes?: string | null;
  guidance_items: string[];
  advisory_notice: string;
  created_at: string;
}

export interface IoTDevice {
  id: string;
  device_uid: string;
  device_name: string;
  protocol: "BLE" | "MQTT";
  firmware_version: string;
  battery_percent: number;
  connection_status: "connected" | "disconnected" | "simulated";
  is_simulated: boolean;
  last_heartbeat_at?: string | null;
  latest_reading?: {
    buckle_closed: boolean;
    strap_tension_n?: number | null;
    battery_percent: number;
    accel_g?: number | null;
    recorded_at: string;
  } | null;
}

export interface RideRecord {
  id: string;
  safety_check_id?: string | null;
  status: string;
  start_time: string;
  end_time?: string | null;
  duration_seconds: number;
  distance_km: number;
  start_lat?: number | null;
  start_lng?: number | null;
  end_lat?: number | null;
  end_lng?: number | null;
  route_points: Array<{ lat: number; lng: number }>;
  passenger_onboard: boolean;
}

export interface EmergencyEvent {
  id: string;
  trigger_type: "manual_sos" | "possible_crash_sensor";
  status: "countdown" | "cancelled" | "alert_sent" | "resolved";
  latitude?: number | null;
  longitude?: number | null;
  impact_g_force?: number | null;
  alert_message?: string | null;
  contacts_notified: Array<{ name: string; phone: string }>;
  disclaimer: string;
  created_at: string;
  resolved_at?: string | null;
}

export interface AnalyticsSummary {
  total_checks: number;
  helmet_compliance_rate: number;
  strap_verification_rate: number;
  uncertain_detection_rate: number;
  passenger_compliance_rate: number;
  connected_device_reliability: number;
  average_safety_score: number;
  trends: Array<{
    date: string;
    total_checks: number;
    completed_checks: number;
    compliance_rate: number;
  }>;
  recent_checks: SafetyCheck[];
}

export interface LearningModule {
  id: string;
  slug: string;
  title: string;
  category: string;
  duration_minutes: number;
  summary: string;
  content_markdown: string;
  quiz: Array<{
    id: string;
    question: string;
    options: string[];
  }>;
}
