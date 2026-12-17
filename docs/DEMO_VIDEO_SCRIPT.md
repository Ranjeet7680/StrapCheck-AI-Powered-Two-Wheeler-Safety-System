# StrapCheck AI — 2-Minute Demo Video Script & Storyboard

> **Production Note:** This is the complete recording script, 16:9 Full HD storyboard, and production guide for **StrapCheck AI**. An actual video file has not yet been recorded. During screen recording, show working application routes and explicitly label simulated AI (`is_demo_mode: true`) and simulated ESP32 IoT functionality as **prototype demonstrations**.

---

## Production Specifications

| Parameter | Specification |
|---|---|
| **Title** | StrapCheck AI — *Strap Before You Start. Ride Safe. Save Lives.* |
| **Video Style** | Cinematic, professional, technology-focused hackathon presentation |
| **Duration** | `02:00` (120 seconds) |
| **Resolution & Aspect Ratio** | `1920 × 1080` (Full HD 1080p), `16:9` |
| **Background Audio** | Soft futuristic instrumental (ducked to `-20 dB` under narration) |
| **Recording & Editing Stack** | **OBS Studio** (screen + mic capture) • **CapCut** (cuts, zoom callouts, lower-thirds, audio mix) • Live human narration |
| **Video Thumbnail Asset** | [`docs/assets/gallery/00_strapcheck_header_banner.jpg`](assets/gallery/00_strapcheck_header_banner.jpg) *(Futuristic Midnight `#080D17` helmet + Safety Green `#22C55E` chin-strap HUD)* |

---

## Shot-by-Shot Storyboard & Voice-Over Script

| Timecode | Visual / Screen Recording Action | On-Screen Callout / Overlay | Voice-Over Narration |
|---|---|---|---|
| **00:00 – 00:15** | Open on dark Midnight title card with **StrapCheck AI** logo, transitioning to [`01_hero_rider_pillion.jpg`](assets/gallery/01_hero_rider_pillion.jpg) and [`10_helmet_rolloff_comparison.jpg`](assets/gallery/10_helmet_rolloff_comparison.jpg) illustrating helmet roll-off vs. fastened strap safety. | `StrapCheck AI` • *The Chin-Strap & Pillion Safety Gap* | *"Every journey begins with a decision. And for millions of two-wheeler riders, that decision can make the difference between safety and serious injury."* |
| **00:15 – 00:30** | Screen-record the live **Landing Page** (`/`) in dark mode (`#080D17`), scrolling past the hero visual and toggling items in the **Pre-Ride Verification Simulator**. | `React + TypeScript + FastAPI` • *Interactive Prototype Simulator* | *"Introducing StrapCheck AI — an intelligent road safety platform designed to protect riders and passengers before their journey begins. Powered by artificial intelligence, computer vision and IoT technology, StrapCheck AI brings preventive road safety into a single digital platform."* |
| **00:30 – 00:45** | Click **Demo Rider** on `/auth` and transition into **Rider Dashboard** (`/dashboard`). Highlight the `0–100` Safety Score card, helmet/strap statuses, weekly compliance bar chart, and ESP32 device status. | `Safety Score: 0–100` • *Live DB-Backed Dashboard* | *"Our intuitive dashboard provides a personalized safety score, helmet verification status and real-time safety recommendations."* |
| **00:45 – 01:05** | Open **AI Scanner** (`/scanner`). Start camera preview (or upload frame), run scan in `unfastened_strap` then `compliant_rider`, showing bounding boxes, confidence scores, lighting feedback, and multilingual voice prompt. | `Prototype Demonstration (Demo Mode)` • *Visual check ≠ strap tension guarantee* | *"Using the AI-powered camera scanner, the system is designed to detect helmets and assess visible chin strap fastening. If a safety issue is identified, the rider receives an immediate alert."* |
| **01:05 – 01:20** | Toggle **Pillion passenger riding today**, switch to `rider_and_passenger_compliant`, check **Manual two-finger chin strap tension check**, and click **Complete & Record Verification**. | `Rider + Pillion Verified` • *Manual Two-Finger Rule Confirmed* | *"StrapCheck AI also supports passenger verification, ensuring that safety is not limited to the person driving."* |
| **01:20 – 01:35** | Navigate to **Smart Helmet IoT** (`/devices`). Toggle simulated ESP32 Hall buckle closure, adjust strap tension (N), and click **Push Simulated Sensor Reading** to show live status update. | `Prototype ESP32 Simulation` • *Passive Telemetry Only (Zero Engine Cutoff)* | *"With optional smart helmet connectivity, IoT sensors can provide additional buckle status information and device monitoring."* |
| **01:35 – 01:45** | Open **Emergency SOS** (`/sos`). Trigger **Simulate Crash Sensor (10s)** to show the cancellation countdown ring, consent-based GPS link, and **Call India 112** button, then tap **I'm Safe — Cancel Alert**. | `Possible Crash Sensor (Not Confirmed Accident)` • *India 112 Shortcut* | *"The emergency assistance module brings GPS-based location sharing, SOS alerts and potential accident detection into one accessible interface."* |
| **01:45 – 01:55** | Quickly cut between **Safety Analytics** (`/analytics`) showing real compliance rates + CSV export and **Fleet Management Portal** (`/fleet`) showing consented rider roster. | `Real DB Analytics & Consent-Based Fleet Portal` | *"Our safety analytics and fleet management dashboard help individuals and organizations understand riding habits and improve safety compliance."* |
| **01:55 – 02:00** | End card featuring **StrapCheck AI** logo, full tagline, and developer credit over [`21_strapcheck_showcase_poster.png`](assets/gallery/21_strapcheck_showcase_poster.png). | **StrapCheck AI** • *Strap Before You Start. Ride Safe. Save Lives.* • **Developed by Ranjeet Kumar** | *"Built with React, TypeScript, Python, FastAPI, computer vision and IoT technologies, StrapCheck AI represents a proactive approach to intelligent transportation. Our mission is simple: prevent avoidable injuries, encourage responsible riding and make every journey safer. StrapCheck AI. Strap Before You Start. Ride Safe. Save Lives. Developed by Ranjeet Kumar. Thank you."* |

---

## Pre-Recording Checklist (OBS Studio + CapCut)

1. **Start Backend & Frontend Locally:**
   - Backend: `cd backend && uvicorn app.main:app --port 8000`
   - Frontend: `cd frontend && npm run dev` (open `http://localhost:5173` in a clean 1920×1080 browser window at `100%` zoom, dark mode enabled).
2. **OBS Studio Configuration:**
   - Base & Output Resolution: `1920×1080`, `60 fps`, `MP4/MKV` (remux to MP4).
   - Audio: Record microphone on Track 1 (`-12 dB` peak, noise suppression enabled).
3. **Compliance & Transparency Labels in CapCut:**
   - Add a clean lower-third badge `Prototype Demonstration — Demo AI Mode` during `00:45–01:05`.
   - Add `Simulated ESP32 Telemetry` during `01:20–01:35`.
   - Keep soft futuristic instrumental background music at `-20 dB` so voice-over stays crisp.
   - Use [`00_strapcheck_header_banner.jpg`](assets/gallery/00_strapcheck_header_banner.jpg) as the 16:9 YouTube/Devpost video thumbnail.
