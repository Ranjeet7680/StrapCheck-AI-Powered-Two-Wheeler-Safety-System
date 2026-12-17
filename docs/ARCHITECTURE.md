# StrapCheck AI — System Architecture

## High-Level Architecture

```mermaid
flowchart LR
    Rider["Rider / Pillion (Web React + Android Compose)"] -->|HTTPS / REST / WS| API["FastAPI Backend (Python 3.11)"]
    ESP32["ESP32 Smart Helmet Buckle (BLE / MQTT)"] -->|BLE / MQTT Telemetry| Rider
    ESP32 -->|Authenticated Telemetry| API
    API -->|ONNX / PyTorch or Demo Mode| AI["AI Engine (YOLO + Chin Strap Classifier)"]
    API -->|SQLAlchemy Async| DB["PostgreSQL / Supabase (18 Tables + RLS)"]
    API -->|Audit & RBAC| Admin["Fleet & Admin Portals"]
```

## AI Safety Verification Workflow

```mermaid
flowchart TD
    A["Open StrapCheck App"] --> B["Activate Camera / Optional ESP32 Buckle Sensor"]
    B --> C["AI Helmet & Visible Chin Strap Assessment"]
    C --> D{"Confidence >= Threshold & Manual Check Complete?"}
    D -- Yes --> E["Checks Completed — Record Verification"]
    D -- No --> F["Attention Required / Unable to Verify"]
    F --> G["Voice Assistant Prompt + Manual Two-Finger Inspection"]
    G --> B
```

## Safety & Privacy Design Boundaries
1. **No Engine Interference**: Neither software nor ESP32 hardware connects to motorcycle ignition, starter relays, or braking systems.
2. **No Guarantee Claims**: Pre-ride verification checks visible cues and manual checklist completion only; it never guarantees ride safety or certifies helmet standards.
3. **Privacy by Default**: Raw camera frames are processed locally or transiently in memory and are not persisted on disk or in object storage by default.
4. **Explicit Consent**: Camera processing, GPS route sharing, and fleet monitoring each use separate opt-in consent toggles aligned with Indian DPDP principles.
