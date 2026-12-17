"""Safety score and pre-ride verification outcome calculator."""

from typing import Literal
from app.schemas.schemas import SafetyVerifyRequest


def evaluate_safety_checklist(
    payload: SafetyVerifyRequest,
) -> tuple[int, Literal["checks_completed", "attention_required", "unable_to_verify"], list[str]]:
    """
    Calculate a deterministic 0-100 pre-ride checklist score and explicit outcome.
    Never returns a guarantee that a ride is safe.
    """
    guidance: list[str] = []
    score = 0

    if payload.passenger_present:
        # Weights with passenger: rider helmet 25, rider strap 25, manual fit 15,
        # passenger helmet 15, passenger strap 10, vehicle 5, emergency contact 5 = 100
        if payload.rider_helmet_status == "detected":
            score += 25
        if payload.rider_strap_status == "appears_fastened":
            score += 25
        if payload.manual_fit_inspected:
            score += 15
        if payload.passenger_helmet_status == "detected":
            score += 15
        if payload.passenger_strap_status == "appears_fastened":
            score += 10
        if payload.vehicle_condition_checked:
            score += 5
        if payload.emergency_contact_ready:
            score += 5
    else:
        # Weights solo rider: rider helmet 35, rider strap 35, manual fit 15, vehicle 10, emergency 5 = 100
        if payload.rider_helmet_status == "detected":
            score += 35
        if payload.rider_strap_status == "appears_fastened":
            score += 35
        if payload.manual_fit_inspected:
            score += 15
        if payload.vehicle_condition_checked:
            score += 10
        if payload.emergency_contact_ready:
            score += 5

    has_negative = False
    has_uncertain_or_incomplete = False

    if payload.rider_helmet_status == "not_detected":
        has_negative = True
        guidance.append("Rider helmet not detected. Wear a certified helmet before riding.")
    elif payload.rider_helmet_status in {"uncertain", "pending"}:
        has_uncertain_or_incomplete = True
        guidance.append("Rider helmet status is uncertain or pending. Rescan in good lighting.")

    if payload.rider_strap_status == "appears_unfastened":
        has_negative = True
        guidance.append("Rider chin strap appears unfastened. Fasten buckle securely.")
    elif payload.rider_strap_status in {"not_visible", "uncertain", "pending"}:
        has_uncertain_or_incomplete = True
        guidance.append("Rider chin strap could not be verified visually. Check it manually.")

    if not payload.manual_fit_inspected:
        has_uncertain_or_incomplete = True
        guidance.append("Perform manual two-finger chin strap tension and helmet fit inspection.")

    if payload.passenger_present:
        if payload.passenger_helmet_status == "not_detected":
            has_negative = True
            guidance.append("Passenger helmet not detected. Pillion rider must wear a helmet.")
        elif payload.passenger_helmet_status in {"uncertain", "pending", "not_applicable"}:
            has_uncertain_or_incomplete = True
            guidance.append("Passenger helmet verification is incomplete.")

        if payload.passenger_strap_status == "appears_unfastened":
            has_negative = True
            guidance.append("Passenger chin strap appears unfastened.")
        elif payload.passenger_strap_status in {"not_visible", "uncertain", "pending", "not_applicable"}:
            has_uncertain_or_incomplete = True
            guidance.append("Passenger chin strap verification is incomplete.")

    if not payload.vehicle_condition_checked:
        guidance.append("Optional: verify tires, mirrors, brakes, and headlights.")
    if not payload.emergency_contact_ready:
        guidance.append("Add or verify at least one emergency contact for SOS readiness.")

    if has_negative:
        outcome: Literal["checks_completed", "attention_required", "unable_to_verify"] = "attention_required"
    elif has_uncertain_or_incomplete:
        outcome = "unable_to_verify"
    else:
        outcome = "checks_completed"
        if not guidance:
            guidance.append("All pre-ride verification steps completed. Ride defensively and stay alert.")

    return min(score, 100), outcome, guidance
