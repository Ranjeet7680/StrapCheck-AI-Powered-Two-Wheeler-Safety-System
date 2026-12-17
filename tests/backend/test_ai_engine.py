"""Unit tests for AI Engine dataset splitting, evaluation metrics, and uninitialized weight handling."""

from pathlib import Path
import sys

AI_ENGINE_DIR = Path(__file__).resolve().parents[2] / "ai-engine"
if str(AI_ENGINE_DIR) not in sys.path:
    sys.path.insert(0, str(AI_ENGINE_DIR))

from datasets.prepare_dataset import SampleRecord, split_by_rider_group  # noqa: E402
from evaluation.evaluate_models import EvalSample, compute_safety_metrics  # noqa: E402
from inference.pipeline import StrapCheckONNXEngine  # noqa: E402


def test_rider_grouped_split_prevents_leakage():
    records = [
        SampleRecord(f"r1_{i}.jpg", "rider_alpha", "helmet", "fastened", "daylight", "full_face")
        for i in range(4)
    ] + [
        SampleRecord(f"r2_{i}.jpg", "rider_beta", "helmet", "unfastened", "indoor", "open_face")
        for i in range(4)
    ] + [
        SampleRecord(f"r3_{i}.jpg", "rider_gamma", "helmet", "fastened", "night", "full_face")
        for i in range(4)
    ]
    splits = split_by_rider_group(records)
    rider_sets = {
        split_name: {rec.rider_group_id for rec in items}
        for split_name, items in splits.items()
    }
    assert rider_sets["train"].isdisjoint(rider_sets["val"])
    assert rider_sets["train"].isdisjoint(rider_sets["test"])
    assert rider_sets["val"].isdisjoint(rider_sets["test"])


def test_evaluation_metrics_calculates_far_and_f1():
    samples = [
        EvalSample("fastened", "fastened", "daylight", "full_face", 18.0),
        EvalSample("fastened", "uncertain", "night", "full_face", 22.0),
        EvalSample("unfastened", "unfastened", "daylight", "open_face", 19.0),
        EvalSample("unfastened", "fastened", "indoor", "open_face", 21.0),  # 1 false accept out of 2
    ]
    metrics = compute_safety_metrics(samples)
    assert metrics["false_acceptance_rate_unfastened"] == 0.5
    assert metrics["false_rejection_rate_fastened"] == 0.5
    assert metrics["total_samples"] == 4


def test_onnx_engine_never_fabricates_when_weights_missing(tmp_path: Path):
    engine = StrapCheckONNXEngine(
        yolo_onnx=tmp_path / "missing_yolo.onnx",
        strap_onnx=tmp_path / "missing_strap.onnx",
    )
    assert engine.is_ready is False
    import numpy as np

    assert engine.predict(np.zeros((120, 120, 3), dtype=np.uint8)) is None
