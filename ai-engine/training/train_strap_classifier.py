"""
Custom Chin-Strap Classification Training Pipeline (PyTorch -> ONNX).
Uses asymmetric class weighting to heavily penalize False Acceptance of unfastened straps.
"""

import argparse
from pathlib import Path

STRAP_CLASSES = [
    "Strap appears fastened",
    "Strap appears unfastened",
    "Strap not visible",
    "Verification uncertain",
]


def build_classifier(num_classes: int = 4):
    import torch.nn as nn
    from torchvision import models

    backbone = models.mobilenet_v3_small(weights=models.MobileNet_V3_Small_Weights.DEFAULT)
    in_features = backbone.classifier[3].in_features
    backbone.classifier[3] = nn.Linear(in_features, num_classes)
    return backbone


def get_asymmetric_loss():
    """
    Safety-critical weighting: misclassifying an unfastened strap as fastened
    carries the highest penalty (FAR minimization).
    """
    import torch
    import torch.nn as nn

    # Order: [fastened, unfastened, not_visible, uncertain]
    weights = torch.tensor([1.0, 2.8, 1.5, 1.3], dtype=torch.float32)
    return nn.CrossEntropyLoss(weight=weights)


def export_to_onnx(model, output_path: Path) -> None:
    import torch

    output_path.parent.mkdir(parents=True, exist_ok=True)
    model.eval()
    dummy = torch.randn(1, 3, 224, 224)
    torch.onnx.export(
        model,
        dummy,
        str(output_path),
        input_names=["chin_roi"],
        output_names=["strap_logits"],
        dynamic_axes={"chin_roi": {0: "batch"}, "strap_logits": {0: "batch"}},
        opset_version=17,
    )
    print(f"Exported strap classifier ONNX to {output_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Export StrapCheck chin strap classifier architecture")
    parser.add_argument("--export-only", action="store_true")
    parser.add_argument("--out", default="weights/strap_classifier.onnx")
    args = parser.parse_args()
    print("Configured safety-weighted strap classes:", STRAP_CLASSES)
    if args.export_only:
        try:
            net = build_classifier()
            export_to_onnx(net, Path(args.out))
        except ImportError as exc:
            print("PyTorch/torchvision not installed in current environment:", exc)
