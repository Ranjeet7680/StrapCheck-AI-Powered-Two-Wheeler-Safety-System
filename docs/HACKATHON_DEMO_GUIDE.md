# StrapCheck AI — Hackathon Demonstration Guide

> Looking for the 2-minute recorded pitch script, 16:9 storyboard, and OBS/CapCut checklist? See [`docs/DEMO_VIDEO_SCRIPT.md`](DEMO_VIDEO_SCRIPT.md).

## 5-Minute Judge Walkthrough

1. **Landing Page & Interactive Simulator (`/`)**
   - Showcase the automotive dark theme (`#080D17` Midnight + `#22C55E` Safety Green) and theme switcher.
   - Toggle checkboxes in the **Pre-Ride Verification Simulator**, including **Passenger travelling**, to show dynamic pillion checks and explicit non-guarantee disclaimers.

2. **Quick Demo Sign-In (`/auth`)**
   - Click **Demo Rider** (`rider@strapcheck.demo`) for instant authenticated access.

3. **AI Helmet & Chin Strap Scanner (`/scanner`)**
   - Start live webcam or upload a frame; switch between Demo Mode scenarios (`Rider Strap Appears Unfastened`, `Low Light / Verification Uncertain`, `Rider + Pillion Compliant`).
   - Show the multilingual Voice Assistant speaking prompts in Hindi/Tamil/English.
   - Check the manual two-finger inspection box and click **Complete & Record Verification**.

4. **Smart Helmet IoT Simulator (`/devices`)**
   - Push simulated ESP32 Hall-effect buckle closure, strap tension (N), battery %, and IMU G-force telemetry.

5. **Emergency SOS & Crash Countdown (`/sos`)**
   - Trigger **Simulate Crash Sensor (10s)** to demonstrate the cancellation countdown, GPS consent toggle, and India `112` shortcut.

6. **Analytics, Academy, Fleet & Admin**
   - Export real database-backed CSV from `/analytics`.
   - Complete a Safety Academy quiz at `/academy` to generate an educational certificate.
   - Sign in as **Fleet Manager** (`fleet@strapcheck.demo`) or **Admin** (`admin@strapcheck.demo`) to demonstrate role-based access control.
