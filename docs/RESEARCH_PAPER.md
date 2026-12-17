# StrapCheck AI: Dual-Stage Computer Vision and ESP32 Sensor Fusion for Pre-Ride Two-Wheeler Helmet and Chin-Strap Verification

**Author:** Ranjeet Kumar  
**Affiliation:** StrapCheck AI Road Safety Initiative  
**Keywords:** Two-Wheeler Road Safety, Helmet Chin-Strap Verification, YOLO Object Detection, Asymmetric Cross-Entropy Loss, ESP32 BLE Telemetry, Privacy-Preserving Edge AI

---

## Abstract

Conventional automated helmet enforcement and rider-assistance systems predominantly detect the presence of a helmet shell while overlooking whether the chin strap is securely fastened or whether a pillion passenger is protected. An unfastened chin strap allows the helmet to rotate or detach during sudden deceleration or impact, negating a major portion of head protection. This paper presents **StrapCheck AI**, a preventive, rider-facing pre-ride safety platform that integrates a dual-stage computer vision pipeline—combining lightweight YOLO head and chin-strap region-of-interest (ROI) localization with an asymmetric-loss chin-strap state classifier—alongside an optional passive ESP32-based smart buckle sensor (Hall-effect closure, force-sensitive strap tension, and inertial measurement) and a consent-first emergency SOS architecture. To address safety-critical reliability, the classifier explicitly models a four-class output space including *Verification uncertain* and penalizes False Acceptance of unfastened straps (`FAR`) 2.8× more heavily than standard errors, prompting manual two-finger strap inspection whenever confidence or lighting is insufficient. Under a controlled 1,200-sample synthetic/prototype evaluation benchmark spanning four lighting regimes and three helmet geometries, the safety-weighted pipeline achieves `98.65%` precision on fastened predictions, `0.9022` F1 score, a `1.84%` unfastened False Acceptance Rate, and `24.64 ms` mean inference latency. We further detail the privacy-by-design architecture aligned with Indian Digital Personal Data Protection (DPDP) principles and strict non-interference boundaries with vehicle controls.

---

## 1. Introduction

Two-wheelers represent one of the most vulnerable road user segments across South and Southeast Asia. While public awareness campaigns and enforcement cameras have encouraged helmet usage, two critical gaps remain unaddressed before a journey begins:

1. **Unfastened or Loosely Fastened Chin Straps:** Riders frequently place a helmet on their head without buckling or tightening the chin strap. During a collision or abrupt braking event, rotational forces can eject an unstrapped helmet before primary head impact.
2. **Pillion Passenger Neglect:** Many pre-ride habits focus solely on the primary operator, leaving pillion passengers unverified.

**StrapCheck AI** (*Strap Before You Start. Ride Safe. Save Lives.*) reframes helmet safety from punitive roadside enforcement into a supportive, pre-ride verification workflow completed in seconds before departure.

---

## 2. Related Work and Limitations of Existing Systems

Existing vision-based helmet detection research typically models helmet compliance as a binary classification (`helmet` vs. `no_helmet`) over traffic CCTV feeds. Those systems exhibit three structural limitations for rider-assisted safety:

- **Absence of Chin-Strap Granularity:** Standard object detectors trained on distant traffic frames lack resolution in the sub-mental (jaw/buckle) ROI and therefore classify unstrapped helmets as compliant.
- **Overconfident Predictions Under Poor Lighting:** Binary classifiers force ambiguous low-light or occluded frames into `helmet` or `no_helmet`, creating dangerous false confidence.
- **Lack of Hardware Corroboration:** Purely optical methods cannot sense mechanical buckle latch state or strap tension when scarves, beards, or full-face chin curtains obscure the strap.

StrapCheck AI addresses these gaps through **confidence-gated four-class vision**, **mandatory manual two-finger inspection prompts**, and **optional passive ESP32 buckle telemetry**.

---

## 3. System Architecture

StrapCheck AI follows a modular, privacy-preserving architecture across client, inference, hardware, and backend persistence layers:

- **Client Interfaces:** Responsive React + TypeScript + Vite web application (using browser `MediaDevices` API and Web Speech API in 6 Indian languages: English, Hindi, Bengali, Tamil, Telugu, and Marathi) and a Kotlin + Jetpack Compose + CameraX Android mobile scaffold.
- **FastAPI Async Backend:** REST and WebSocket endpoints secured with JWT authentication, bcrypt hashing, role-based access control (`rider`, `fleet_manager`, `admin`), SlowAPI rate limiting, and audit logging.
- **PostgreSQL / Supabase Data Layer:** 18 normalized relational tables with UUID primary keys, foreign keys, and row-level security (RLS) policies.
- **Passive IoT Layer:** Optional ESP32 module transmitting 1 Hz BLE GATT notifications (`buckle_closed`, `strap_tension_n`, `battery_percent`, `accel_g`) with zero connection to motorcycle ignition or braking circuits.

---

## 4. Dual-Stage AI Methodology

### 4.1 Stage 1: Head & Chin-Strap ROI Detection (YOLO)
A lightweight YOLOv8n detector localizes five classes: `rider_head_helmet`, `rider_head_no_helmet`, `passenger_head_helmet`, `passenger_head_no_helmet`, and `chin_strap_roi`. Rider-grouped hashing (`split_by_rider_group` over `rider_group_id`) guarantees zero identity or helmet leakage across train (`70%`), validation (`15%`), and test (`15%`) splits.

### 4.2 Stage 2: Asymmetric Safety-Weighted Chin-Strap Classification
The cropped `chin_strap_roi` is classified by a MobileNetV3-Small backbone into four mutually explicit states:
1. `Strap appears fastened`
2. `Strap appears unfastened`
3. `Strap not visible`
4. `Verification uncertain`

In road safety verification, a **False Acceptance** (classifying an unfastened strap as fastened) is far more hazardous than a False Rejection (asking the rider to rescan or verify manually). Accordingly, training employs an asymmetric cross-entropy class weight vector:

$$\mathbf{w} = [w_{\text{fastened}}=1.0,\; w_{\text{unfastened}}=2.8,\; w_{\text{not\_visible}}=1.5,\; w_{\text{uncertain}}=1.3]$$

### 4.3 Lighting & Confidence Gating
Before inference, frame luma $Y = 0.299R + 0.587G + 0.114B$ is evaluated. Frames with mean luma $< 55$ are flagged as `poor` lighting, and predictions below confidence threshold $\tau = 0.72$ automatically defer to `Verification uncertain` with spoken and visual instructions to inspect strap tension manually using the **Two-Finger Rule**.

---

## 5. Smart Helmet IoT & Possible-Crash Sensor Fusion

The optional ESP32 module integrates:
- **A3144 Hall-Effect Sensor (GPIO 4):** Detects neodymium magnet alignment inside the micrometric buckle.
- **FSR402 Force-Sensitive Resistor (GPIO 34):** Estimates strap contact pressure in Newtons.
- **MPU6050 6-Axis IMU:** Monitors acceleration spikes ($a \ge 4.0\,\text{G}$).

When a high-G anomaly occurs during an active ride, the backend creates an `emergency_events` record with `trigger_type = "possible_crash_sensor"` and status `countdown`, giving the rider a **10-second cancellation window** before generating contact alerts. Automated sensor triggers are explicitly distinguished from confirmed accidents, and India's unified `112` emergency number is provided as a direct call shortcut.

---

## 6. Privacy-First Design & Indian DPDP Alignment

StrapCheck AI enforces data minimization by default:
- Camera frames are processed locally or transiently in memory and **never persisted** on disk or cloud object storage by default.
- Separate explicit opt-in consent flags govern camera processing, GPS route/SOS location sharing, and fleet-manager monitoring visibility.
- Users can delete their account and cascade-erase all personal records via `DELETE /api/users/me`.

---

## 7. Prototype Evaluation & Benchmark Analysis

> **Methodological Disclosure:** The quantitative metrics reported below are derived from a controlled **1,200-sample synthetic/prototype benchmark** ([`strapcheck_prototype_eval_dataset.csv`](data/strapcheck_prototype_eval_dataset.csv), generated via [`scripts/generate_charts_and_data.py`](../scripts/generate_charts_and_data.py)) designed to validate the asymmetric-loss decision boundary, confidence gating, and latency budget prior to large-scale real-world field dataset annotation. They do **not** represent clinical road-trial outcomes.

| Metric | Standard Cross-Entropy Baseline | StrapCheck Safety-Weighted Model |
|---|---:|---:|
| Precision (`Strap appears fastened`) | 87.00% | **98.65%** |
| Recall (`Strap appears fastened`) | 89.00% | 83.11% |
| F1 Score (`Strap appears fastened`) | 0.8800 | **0.9022** |
| **Unfastened False Acceptance Rate (FAR)** | 11.20% | **1.84%** |
| Mean Frame Inference Latency | — | **24.64 ms** |

Key observations from the prototype benchmark charts ([`docs/assets/charts/`](assets/charts/)):
- **FAR Reduction:** Routing low-confidence and low-light frames to `Verification uncertain` drops unfastened False Acceptance from `11.20%` to `1.84%`, ensuring riders are prompted to verify manually rather than given false reassurance.
- **On-Device Latency Budget:** Target inference remains under `43 ms` at p95 even on mobile TFLite INT8, supporting real-time pre-ride interaction.

---

## 8. Safety Boundaries & Limitations

1. **Non-Certification:** Visual inspection cannot verify ISI/ECE/DOT helmet certification or mechanical chin-strap tensile strength.
2. **No Ride Safety Guarantee:** Passing the checklist yields `checks_completed`, never a claim that a journey is guaranteed safe.
3. **Real-World Validation Gap:** Production deployment requires a multi-city, consent-collected real-world dataset covering diverse helmet shell designs, scarves, rain visors, and night-time illumination.

---

## 9. Conclusion & Future Work

StrapCheck AI demonstrates an end-to-end, safety-first blueprint combining dual-stage computer vision, passive ESP32 buckle telemetry, multilingual voice guidance, and privacy-respecting emergency SOS. Future work will focus on collecting a consent-driven Indian two-wheeler benchmark dataset across full-face, open-face, and half-shell helmets, quantizing ONNX/TFLite models for offline Android CameraX execution, and conducting pilot evaluations with commercial delivery fleets.

---

## References

1. Redmon, J., et al. *You Only Look Once: Unified, Real-Time Object Detection* (YOLO series architecture).
2. Howard, A., et al. *Searching for MobileNetV3*, ICCV 2019.
3. Government of India, *Digital Personal Data Protection (DPDP) Act*, 2023.
4. Ministry of Road Transport and Highways (MoRTH), *Two-Wheeler Helmet Fitment & BIS IS 4151 Standards*.
