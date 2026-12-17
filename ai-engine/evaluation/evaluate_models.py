"""
Model evaluation metrics for StrapCheck AI.
Computes Precision, Recall, F1, False Acceptance Rate (FAR for unfastened straps),
False Rejection Rate (FRR), latency percentiles, and subgroup breakdowns by lighting & helmet type.
"""

from collections import defaultdict
from dataclasses import dataclass
from typing import Sequence


@dataclass
class EvalSample:
    y_true: str  # "fastened" | "unfastened" | "not_visible"
    y_pred: str  # "fastened" | "unfastened" | "not_visible" | "uncertain"
    lighting: str
    helmet_type: str
    latency_ms: float


def compute_safety_metrics(samples: Sequence[EvalSample]) -> dict:
    if not samples:
        return {"error": "No evaluation samples provided."}

    tp = sum(1 for s in samples if s.y_true == "fastened" and s.y_pred == "fastened")
    fp_fastened = sum(1 for s in samples if s.y_true != "fastened" and s.y_pred == "fastened")
    fn_fastened = sum(1 for s in samples if s.y_true == "fastened" and s.y_pred != "fastened")

    # Critical safety metric: False Acceptance Rate of unfastened straps predicted as fastened
    actual_unfastened = [s for s in samples if s.y_true == "unfastened"]
    false_accepts = sum(1 for s in actual_unfastened if s.y_pred == "fastened")
    far_unfastened = (false_accepts / len(actual_unfastened)) if actual_unfastened else 0.0

    actual_fastened = [s for s in samples if s.y_true == "fastened"]
    false_rejects = sum(1 for s in actual_fastened if s.y_pred != "fastened")
    frr_fastened = (false_rejects / len(actual_fastened)) if actual_fastened else 0.0

    precision = tp / (tp + fp_fastened) if (tp + fp_fastened) else 0.0
    recall = tp / (tp + fn_fastened) if (tp + fn_fastened) else 0.0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0

    latencies = sorted(s.latency_ms for s in samples)
    p95_idx = min(len(latencies) - 1, int(0.95 * len(latencies)))

    by_lighting: dict[str, list[EvalSample]] = defaultdict(list)
    by_helmet: dict[str, list[EvalSample]] = defaultdict(list)
    for s in samples:
        by_lighting[s.lighting].append(s)
        by_helmet[s.helmet_type].append(s)

    return {
        "total_samples": len(samples),
        "precision_fastened": round(precision, 4),
        "recall_fastened": round(recall, 4),
        "f1_fastened": round(f1, 4),
        "false_acceptance_rate_unfastened": round(far_unfastened, 4),
        "false_rejection_rate_fastened": round(frr_fastened, 4),
        "mean_latency_ms": round(sum(latencies) / len(latencies), 2),
        "p95_latency_ms": round(latencies[p95_idx], 2),
        "lighting_counts": {k: len(v) for k, v in by_lighting.items()},
        "helmet_type_counts": {k: len(v) for k, v in by_helmet.items()},
    }
