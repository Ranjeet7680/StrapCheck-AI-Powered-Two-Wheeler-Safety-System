<div align="center">

![StrapCheck AI Header Banner](docs/assets/strapcheck-banner.jpg)

# StrapCheck AI — AI-Powered Two-Wheeler Safety System

**Strap Before You Start. Ride Safe. Save Lives.**

[![React](https://img.shields.io/badge/Frontend-React%2018%20%7C%20TypeScript%20%7C%20Vite-2563EB?style=for-the-badge&logo=react&logoColor=white)](frontend/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%7C%20Python%203.11-22C55E?style=for-the-badge&logo=fastapi&logoColor=080D17)](backend/)
[![AI Engine](https://img.shields.io/badge/AI%20Engine-YOLO%20%7C%20PyTorch%20%7C%20ONNX-F59E0B?style=for-the-badge&logo=pytorch&logoColor=white)](ai-engine/)
[![IoT](https://img.shields.io/badge/Smart%20Helmet-ESP32%20BLE%20%2F%20MQTT-0EA5E9?style=for-the-badge&logo=espressif&logoColor=white)](iot-firmware/esp32/)
[![Android](https://img.shields.io/badge/Mobile-Kotlin%20%7C%20Jetpack%20Compose-22C55E?style=for-the-badge&logo=android&logoColor=080D17)](android-app/)

**Developed by Ranjeet Kumar** • *Challenge Theme: Protecting Two-Wheeler Riders* • *Category: AI, Computer Vision, IoT & Road Safety*

</div>

---

## Overview

**StrapCheck AI** is an intelligent road safety platform that uses computer vision, machine learning, and IoT sensors to verify helmet usage and assess chin strap fastening for both two-wheeler riders and pillion passengers. It combines real-time alerts, smart helmet connectivity, emergency SOS with crash-anomaly countdown, multilingual voice guidance, and safety analytics to promote safer two-wheeler journeys.

Unlike conventional helmet detection systems that only check whether a helmet shell is visible, StrapCheck focuses on **pre-ride chin strap fastening verification, passenger protection, manual two-finger tension guidance, and preventive safety habits**.

> [!IMPORTANT]
> **Safety, Privacy & Demonstration Mode Notice**
> - Visual AI detection assesses visible helmet presence and visible chin-strap indicators only. It **cannot** measure mechanical strap tension, certify helmet safety standards (ISI / ECE / DOT), or guarantee that a ride is safe.
> - When trained model weights are not present in [`ai-engine/weights/`](ai-engine/weights/README.md), StrapCheck runs in a clearly labelled **Demonstration Mode** (`is_demo_mode: true`) and never fabricates real neural-network outputs.
> - Neither the software nor the ESP32 hardware interferes with motorcycle ignition, starter relays, or braking controls.
> - Raw camera frames are processed transiently in memory or locally in the browser and are **not retained by default**.

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Rider & Operator Clients"]
        Web["Web App (React + TypeScript + Vite)"]
        Mobile["Android App (Kotlin + Jetpack Compose + CameraX)"]
        ESP["ESP32 Helmet Module (Hall Buckle + FSR + MPU6050)"]
    end

    subgraph Backend["FastAPI Async Core (Python 3.11)"]
        API["REST API + JWT Auth + RBAC + Rate Limiter"]
        WS["WebSocket Telemetry Hub (/ws/telemetry)"]
        AI["AI Inference Service (ONNX / PyTorch / Demo Mode)"]
    end

    subgraph Data["Data & Analytics Layer"]
        DB["PostgreSQL / Supabase (18 Tables + RLS)"]
        Eval["AI Training & Evaluation Pipeline"]
    end

    ESP -->|"BLE GATT / MQTT Telemetry"| Web
    ESP -->|"Authenticated Telemetry"| API
    Web -->|"HTTPS REST + Camera Frame"| API
    Mobile -->|"On-Device TFLite + REST"| API
    Web <-->|"Real-Time Alerts"| WS
    API --> AI
    API --> WS
    API --> DB
    Eval -->|"Exported ONNX / TFLite Weights"| AI
```

---

## AI Pre-Ride Verification Workflow

```mermaid
flowchart TD
    Start(["Open StrapCheck App"]) --> Mode{"Select Mode"}
    Mode -->|"Camera / Upload"| Scan["Capture Frame via MediaDevices API"]
    Mode -->|"Optional IoT"| BLE["Read ESP32 Buckle & Tension Sensor"]
    Scan --> Quality["Check Lighting Quality & Confidence Threshold"]
    BLE --> Quality

    Quality -->|"Helmet + Strap Detected"| Manual["Confirm Manual Two-Finger Strap Fit"]
    Quality -->|"Unfastened / Missing"| Alert["Attention Required: Voice Alert in 6 Languages"]
    Quality -->|"Low Light / Obscured"| Uncertain["Unable to Verify: Request Rescan or Manual Check"]

    Alert --> Fix["Fasten Chin Strap / Put On Helmet"]
    Uncertain --> Fix
    Fix --> Scan

    Manual --> Score["Compute Safety Checklist Score (0-100)"]
    Score --> Record["Record Pre-Ride Check & Enable Ride Tracker / SOS"]
```

---

## Smart Helmet IoT & Emergency SOS Sequence

```mermaid
sequenceDiagram
    actor Rider
    participant App as StrapCheck Web/Mobile
    participant ESP as ESP32 Smart Buckle
    participant API as FastAPI Backend
    participant Contacts as Emergency Contacts / 112

    ESP->>App: BLE Notify (buckle_closed=true, tension=14.2N, battery=88%)
    App->>API: POST /api/devices/{id}/telemetry
    API-->>App: WS Broadcast (iot_telemetry)

    Note over ESP,API: During Ride — High-G Anomaly Detected
    ESP->>API: Telemetry (accel_g >= 4.0)
    App->>API: POST /api/emergency/sos (trigger_type="possible_crash_sensor")
    API-->>App: Status "countdown" (10s Cancellation Window)

    alt Rider Cancels Within Countdown
        Rider->>App: Tap "I'm Safe — Cancel Alert"
        App->>API: POST /api/emergency/sos/{id}/cancel
        API-->>App: Status "cancelled"
    else Countdown Expires Without Cancellation
        App->>API: POST /api/emergency/sos/{id}/confirm
        API-->>Contacts: Generate Location-Shared SOS Message + India 112 Shortcut
    end
```

---

## Database Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--|| USER_PROFILES : has
    USERS ||--o{ VEHICLES : owns
    USERS ||--o{ EMERGENCY_CONTACTS : configures
    USERS ||--o{ IOT_DEVICES : pairs
    IOT_DEVICES ||--o{ SENSOR_READINGS : emits
    USERS ||--o{ SAFETY_CHECKS : completes
    SAFETY_CHECKS ||--o{ DETECTION_RESULTS : records
    USERS ||--o{ RIDES : tracks
    RIDES ||--o{ EMERGENCY_EVENTS : triggers
    FLEETS ||--o{ FLEET_MEMBERS : manages
    USERS ||--o{ FLEET_MEMBERS : joins
    LEARNING_MODULES ||--o{ QUIZ_RESULTS : evaluates
    USERS ||--o{ QUIZ_RESULTS : earns
    USERS ||--o{ AUDIT_LOGS : audited_in
```

---

## Core Features

| Feature | Functionality | Implementation |
|---|---|---|
| **AI Helmet Detection** | Detect rider & passenger helmets with bounding boxes & confidence scores | [`inference_service.py`](backend/app/services/inference_service.py), [`ScannerPage.tsx`](frontend/src/pages/ScannerPage.tsx) |
| **Chin Strap Verification** | Classify `Strap appears fastened`, `unfastened`, `not visible`, or `uncertain` | [`train_strap_classifier.py`](ai-engine/training/train_strap_classifier.py) |
| **Passenger Detection** | Dynamic pillion rider helmet & strap checklist checks | [`PreRideSimulator.tsx`](frontend/src/components/PreRideSimulator.tsx), [`safety_service.py`](backend/app/services/safety_service.py) |
| **Pre-Ride Safety Score** | Deterministic `0–100` score with `checks_completed`, `attention_required`, or `unable_to_verify` | [`safety_service.py`](backend/app/services/safety_service.py) |
| **Smart Helmet IoT** | ESP32 Hall buckle closure, FSR tension, battery, heartbeat & demo simulator | [`strapcheck_helmet.ino`](iot-firmware/esp32/strapcheck_helmet.ino), [`DevicesPage.tsx`](frontend/src/pages/DevicesPage.tsx) |
| **Multilingual Voice Assistant** | Spoken guidance in English, Hindi, Bengali, Tamil, Telugu & Marathi | [`useVoiceAssistant.ts`](frontend/src/hooks/useVoiceAssistant.ts) |
| **Emergency SOS & Crash Alert** | Manual SOS, possible-crash 10s cancellation countdown, GPS consent & India `112` | [`emergency.py`](backend/app/api/emergency.py), [`SosPage.tsx`](frontend/src/pages/SosPage.tsx) |
| **Ride Tracking** | Ride timer, optional OpenStreetMap coordinates, distraction-free moving lock & JSON report | [`rides.py`](backend/app/api/rides.py), [`RidesPage.tsx`](frontend/src/pages/RidesPage.tsx) |
| **Safety Analytics** | Database-backed compliance trends, date filters, CSV export & print/PDF reports | [`analytics.py`](backend/app/api/analytics.py), [`AnalyticsPage.tsx`](frontend/src/pages/AnalyticsPage.tsx) |
| **Fleet Management** | Consent-based commercial rider compliance monitoring & CSV reports | [`fleet.py`](backend/app/api/fleet.py), [`FleetPage.tsx`](frontend/src/pages/FleetPage.tsx) |
| **Road Safety Academy** | Interactive helmet fit, strap tension, pillion & India 112 modules + quizzes | [`academy.py`](backend/app/api/academy.py), [`AcademyPage.tsx`](frontend/src/pages/AcademyPage.tsx) |
| **Admin Dashboard** | System health, user/role management, model telemetry, audit logs & feedback queue | [`admin.py`](backend/app/api/admin.py), [`AdminPage.tsx`](frontend/src/pages/AdminPage.tsx) |

---

## Technology Stack & Design System

| Layer | Technology |
|---|---|
| **Web Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons |
| **Mobile Application** | Kotlin, Jetpack Compose, CameraX, TensorFlow Lite (Android scaffold) |
| **Backend** | Python 3.11, FastAPI (async), Pydantic v2, SQLAlchemy 2.0, SlowAPI, WebSockets |
| **AI & Computer Vision** | YOLO (Ultralytics), PyTorch, OpenCV, ONNX Runtime / TFLite |
| **Database & Auth** | PostgreSQL / Supabase (18 tables + RLS), SQLite async local fallback, JWT + bcrypt |
| **IoT Hardware** | ESP32 (Arduino BLE GATT / MQTT), A3144 Hall Buckle Sensor, FSR402, MPU6050 |
| **Testing & CI/CD** | Pytest, Vitest, Playwright, Docker, Docker Compose, GitHub Actions, Vercel, Cloud Run |

**UI Colour Palette:** Midnight `#080D17` • Surface `#111827` • Safety Green `#22C55E` • Technology Blue `#2563EB` • Warning `#F59E0B` • Danger `#EF4444` • Light Background `#F8FAFC` • Fonts: `Space Grotesk` & `Inter`

---

## Project Structure

```text
StrapCheck-AI/
├── frontend/                  # React + TypeScript + Vite web application
│   ├── src/
│   │   ├── components/        # BrandLogo, ThemeToggle, PreRideSimulator, ToastContainer
│   │   ├── pages/             # Landing, Auth, Dashboard, Scanner, Devices, Rides, SOS, Analytics, Academy, Fleet, Admin, Profile
│   │   ├── layouts/           # AppLayout with responsive sidebar & SOS shortcut
│   │   ├── hooks/             # useVoiceAssistant (6 Indian languages)
│   │   ├── services/          # Typed API client & token storage
│   │   ├── store/             # AuthContext & toast notifications
│   │   └── themes/            # Light / Dark / System theme provider
│   ├── Dockerfile & nginx.conf
│   ├── vercel.json
│   └── package.json
├── backend/                   # Python FastAPI async backend
│   ├── app/
│   │   ├── api/               # auth, users, safety, rides, devices, emergency, analytics, fleet, academy, admin, feedback, ws
│   │   ├── models/            # SQLAlchemy ORM models (18 tables)
│   │   ├── schemas/           # Pydantic v2 validation schemas
│   │   ├── services/          # inference_service, safety_service, seed_service
│   │   ├── security/          # JWT auth, bcrypt hashing, RBAC, audit logging, SlowAPI rate limiter
│   │   └── main.py
│   ├── Dockerfile
│   └── requirements.txt
├── ai-engine/                 # ML dataset prep, training, inference & evaluation
│   ├── datasets/              # Consent protocol & rider-grouped dataset splitter
│   ├── training/              # YOLO detector & asymmetric-loss chin-strap classifier
│   ├── inference/             # ONNX Runtime inference wrapper with lighting check
│   ├── weights/               # Model weights directory (demo mode active when empty)
│   └── evaluation/            # Precision, Recall, F1, FAR (unfastened), FRR & latency metrics
├── android-app/               # Kotlin + Jetpack Compose + CameraX + TFLite scaffold
├── iot-firmware/esp32/        # ESP32 BLE telemetry firmware & hardware wiring guide
├── database/                  # PostgreSQL migrations (001_initial_schema.sql) & seed.sql
├── tests/                     # Pytest backend/AI suites & Playwright E2E spec
├── docs/                      # Architecture, Deployment & Hackathon Demo guides + Banner assets
├── .github/workflows/ci.yml   # Automated CI pipeline
├── docker-compose.yml         # PostgreSQL + FastAPI + Nginx Frontend stack
└── .env.example               # Environment configuration template
```

---

## API Overview

Interactive Swagger / OpenAPI docs are served automatically at `http://localhost:8000/docs`.

| Method & Endpoint | Description | Access |
|---|---|---|
| `POST /api/auth/register` / `login` / `google` | User registration, login, Google OAuth bridge, reset & refresh | Public |
| `GET` / `PATCH` / `DELETE /api/users/me` | Profile, language, vehicle, DPDP consent controls & account deletion | Authenticated |
| `POST /api/safety/scan` | Helmet & chin strap scan (JSON demo or uploaded JPEG/PNG/WebP frame) | Authenticated |
| `POST /api/safety/verify` & `GET /history` | Compute 0–100 checklist score, outcome & record history | Authenticated |
| `POST /api/rides/start` / `end` & `GET /{id}/report` | Ride tracking, route points & downloadable JSON ride report | Authenticated |
| `POST /api/devices/pair` & `/{id}/telemetry` | Pair ESP32 BLE/MQTT device & ingest buckle/tension/battery/IMU data | Authenticated |
| `POST /api/emergency/sos` & `/{id}/cancel` | Manual SOS or possible-crash countdown with cancellation & India `112` | Authenticated |
| `GET /api/analytics/summary` & `/export` | Real DB compliance metrics, date filtering & CSV export | Authenticated |
| `GET` / `POST /api/fleet/riders` & `/export` | Consent-based fleet rider overview, registration & CSV export | Fleet Manager / Admin |
| `GET /api/academy/modules` & `POST /{id}/quiz` | Educational lessons, quizzes & certificate generation | Authenticated |
| `GET /api/admin/system-health` | System health, users, role updates, model metrics & audit logs | Admin |
| `WS /ws/telemetry/{user_id}` | Real-time IoT telemetry & emergency event stream | Authenticated |

---

## Quick Start

### 1. Run Locally (Backend + Frontend)

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser (Vite proxies `/api` and `/ws` to `http://127.0.0.1:8000`).

### 2. Run with Docker Compose (PostgreSQL + Backend + Frontend)
```bash
cp .env.example .env
docker compose up --build
```
- Web App: `http://localhost:3000`
- Backend API & Swagger: `http://localhost:8000/docs`

### 3. Quick Demo Accounts
| Role | Email | Password |
|---|---|---|
| **Rider** | `rider@strapcheck.demo` | `StrapCheckDemo123!` |
| **Fleet Manager** | `fleet@strapcheck.demo` | `StrapCheckDemo123!` |
| **Admin** | `admin@strapcheck.demo` | `StrapCheckDemo123!` |

---

## Testing

```bash
# Backend & AI Engine tests (Pytest)
python -m pytest tests/backend -v

# Frontend component tests (Vitest)
cd frontend && npm test

# Frontend TypeScript check & production build
cd frontend && npm run build
```

---

## Prototype Benchmark Charts, Datasets & Research Paper

StrapCheck AI includes an academic research paper, prototype evaluation datasets (`N = 1,200` synthetic benchmark samples), and reproducible Matplotlib charts:

- **Research Paper:** [`docs/RESEARCH_PAPER.md`](docs/RESEARCH_PAPER.md) | IEEE LaTeX: [`docs/research_paper.tex`](docs/research_paper.tex)
- **GitHub Wiki:** [StrapCheck AI Wiki](https://github.com/Ranjeet7680/StrapCheck-AI-Powered-Two-Wheeler-Safety-System/wiki) *(prepared in `wiki/`)*
- **Visual Gallery (22 Plates):** [`docs/assets/gallery/`](docs/assets/gallery/) *(13 AI-generated visuals + 9 schematic UI/architecture plates)*
- **Datasets & Charts:** [`docs/data/`](docs/data/) & [`docs/assets/charts/`](docs/assets/charts/)

| Chin-Strap Class Distribution (Pie Chart) | Safety-Weighted Classifier vs Baseline (Bar Chart) |
|---|---|
| ![Pie Chart](docs/assets/charts/pie_strap_class_distribution.png) | ![Bar Chart](docs/assets/charts/bar_model_comparison.png) |

| Pre-Ride Checklist Outcomes (Bar Chart) | ESP32 BLE Telemetry Stream |
|---|---|
| ![Outcomes Bar Chart](docs/assets/charts/bar_checklist_outcomes.png) | ![Telemetry Chart](docs/assets/charts/line_iot_buckle_telemetry.png) |

Regenerate all prototype datasets and charts locally via `pip`:
```bash
pip install matplotlib numpy pillow
python scripts/generate_charts_and_data.py
python scripts/render_additional_visuals.py
```

---

## 2-Minute Cinematic Product Demo Video

![StrapCheck AI Video Thumbnail](video-production/output/StrapCheck_AI_Thumbnail.png)

StrapCheck AI includes an autonomous **Remotion + Playwright + Edge-TTS + FFmpeg** video production module ([`video-production/`](video-production/README.md)) that captures the running app, generates timed English narration (`Voiceover.mp3`) and synchronized captions (`Subtitles.srt`), and renders Full HD `1080p @ 30fps` videos:

- **120s Full Demo Video (`StrapCheck_AI_Demo_1080p.mp4`)** — Available in [GitHub Releases (`v1.1.0`)](https://github.com/Ranjeet7680/StrapCheck-AI-Powered-Two-Wheeler-Safety-System/releases/tag/v1.1.0)
- **30s Highlight Trailer (`StrapCheck_AI_Trailer_30sec.mp4`)** — Available in [GitHub Releases (`v1.1.0`)](https://github.com/Ranjeet7680/StrapCheck-AI-Powered-Two-Wheeler-Safety-System/releases/tag/v1.1.0)
- **Editable Source & Render Guide:** [`video-production/README.md`](video-production/README.md) & [`docs/DEMO_VIDEO_SCRIPT.md`](docs/DEMO_VIDEO_SCRIPT.md)

---

## Additional Documentation

- [2-Minute Demo Video Script & 16:9 Storyboard](docs/DEMO_VIDEO_SCRIPT.md) *(OBS Studio + CapCut production guide & voice-over)*
- [System Architecture & Safety Boundaries](docs/ARCHITECTURE.md)
- [Cloud & Docker Deployment Guide](docs/DEPLOYMENT.md)
- [5-Minute Hackathon Demonstration Guide](docs/HACKATHON_DEMO_GUIDE.md)
- [ESP32 Smart Helmet Hardware Guide](iot-firmware/esp32/README.md)
- [AI Dataset Consent & Annotation Protocol](ai-engine/datasets/README.md)

---

<div align="center">

**StrapCheck AI** — *Strap Before You Start. Ride Safe. Save Lives.*  
Developed by **Ranjeet Kumar**

</div>
