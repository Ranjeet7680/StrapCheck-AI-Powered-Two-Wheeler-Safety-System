"""
YOLO Helmet & Chin-Strap ROI Detection Training Script.
Trains YOLOv8n/YOLO11n on annotated rider/passenger datasets and exports to ONNX & TFLite.
"""

import argparse
from pathlib import Path


def train_and_export(data_yaml: str, epochs: int, imgsz: int, export_dir: Path) -> None:
    try:
        from ultralytics import YOLO
    except ImportError as exc:
        raise RuntimeError(
            "ultralytics package is required for training. Install with: pip install ultralytics"
        ) from exc

    export_dir.mkdir(parents=True, exist_ok=True)
    model = YOLO("yolov8n.pt")
    model.train(
        data=data_yaml,
        epochs=epochs,
        imgsz=imgsz,
        project=str(export_dir / "runs"),
        name="helmet_yolo",
        patience=15,
    )
    onnx_path = model.export(format="onnx", imgsz=imgsz, simplify=True)
    tflite_path = model.export(format="tflite", imgsz=imgsz)
    print(f"Exported ONNX weights: {onnx_path}")
    print(f"Exported TFLite weights: {tflite_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train StrapCheck YOLO helmet detector")
    parser.add_argument("--data", default="datasets/helmet_yolo.yaml")
    parser.add_argument("--epochs", type=int, default=60)
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument("--out", default="weights")
    args = parser.parse_args()
    train_and_export(args.data, args.epochs, args.imgsz, Path(args.out))
