# StrapCheck AI Dataset Protocol & Annotation Schema

## Consent & Privacy Policy
- Every participant photographed or recorded for training/validation must sign explicit informed consent.
- Raw camera frames are **never** stored by default in the production application.
- Rider IDs are pseudonymous UUIDs so splits can be grouped strictly by rider (`GroupShuffleSplit`) to prevent data leakage across frames from the same rider or helmet.

## Annotation Classes

### Stage 1: YOLO Object Detection (`helmet_yolo.yaml`)
- `0`: `rider_head_helmet` — Helmet detected on primary rider
- `1`: `rider_head_no_helmet` — Primary rider head without helmet
- `2`: `passenger_head_helmet` — Helmet detected on pillion passenger
- `3`: `passenger_head_no_helmet` — Pillion passenger head without helmet
- `4`: `chin_strap_roi` — Lower jaw / chin-strap region of interest

### Stage 2: Chin Strap Classifier (`strap_classifier`)
- `0`: `strap_appears_fastened`
- `1`: `strap_appears_unfastened`
- `2`: `strap_not_visible`
- `3`: `verification_uncertain`

> **Safety Limitation**: Visual classification detects visible buckle/strap cues only. It cannot measure mechanical strap tension or certify helmet standards (ISI / ECE / DOT).
