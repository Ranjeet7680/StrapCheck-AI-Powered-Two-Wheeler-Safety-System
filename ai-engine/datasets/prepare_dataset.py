"""
Dataset preprocessing, augmentation, and rider-grouped splitting for StrapCheck AI.
Ensures frames from the same rider never leak across train, validation, and test splits.
"""

from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
from typing import Sequence
import cv2
import numpy as np


@dataclass
class SampleRecord:
    image_path: str
    rider_group_id: str
    helmet_label: str
    strap_label: str
    lighting: str  # daylight | overcast | indoor | night
    helmet_type: str  # full_face | open_face | half_shell


def preprocess_frame(image_bgr: np.ndarray, target_size: tuple[int, int] = (640, 640)) -> np.ndarray:
    """Letterbox-resize and normalize image for YOLO / classifier ingestion."""
    resized = cv2.resize(image_bgr, target_size, interpolation=cv2.INTER_AREA)
    rgb = cv2.cvtColor(resized, cv2.COLOR_BGR2RGB)
    return rgb.astype(np.float32) / 255.0


def augment_training_frame(image_rgb: np.ndarray, seed: int = 42) -> np.ndarray:
    """Deterministic photometric & geometric augmentations (brightness, horizontal flip)."""
    rng = np.random.default_rng(seed)
    out = image_rgb.copy()
    # Brightness jitter (+/- 20%) to improve resilience across daylight & dusk
    alpha = float(rng.uniform(0.8, 1.2))
    out = np.clip(out * alpha, 0.0, 1.0)
    if rng.random() > 0.5:
        out = np.fliplr(out)
    return out


def split_by_rider_group(
    records: Sequence[SampleRecord],
    train_ratio: float = 0.70,
    val_ratio: float = 0.15,
) -> dict[str, list[SampleRecord]]:
    """
    Deterministic hash-based split grouped by `rider_group_id`.
    Guarantees zero rider identity leakage across train/val/test sets.
    """
    splits: dict[str, list[SampleRecord]] = {"train": [], "val": [], "test": []}
    for rec in records:
        digest = hashlib.sha256(rec.rider_group_id.encode("utf-8")).hexdigest()
        bucket = int(digest[:8], 16) / 0xFFFFFFFF
        if bucket < train_ratio:
            splits["train"].append(rec)
        elif bucket < train_ratio + val_ratio:
            splits["val"].append(rec)
        else:
            splits["test"].append(rec)
    return splits


if __name__ == "__main__":
    manifest_path = Path(__file__).parent / "sample_manifest.json"
    sample = [
        SampleRecord("demo_01.jpg", "rider_001", "helmet", "appears_fastened", "daylight", "full_face"),
        SampleRecord("demo_02.jpg", "rider_002", "helmet", "appears_unfastened", "indoor", "open_face"),
        SampleRecord("demo_03.jpg", "rider_003", "no_helmet", "not_visible", "night", "none"),
    ]
    grouped = split_by_rider_group(sample)
    summary = {k: len(v) for k, v in grouped.items()}
    print("Rider-grouped split summary:", json.dumps(summary))
