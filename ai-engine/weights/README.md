# AI Model Weights Directory

Place exported model artifacts here:
- `helmet_yolo.onnx` (or `.tflite`) — YOLO rider/passenger helmet & chin-strap ROI detector
- `strap_classifier.onnx` — MobileNetV3 / custom chin-strap fastening classifier

When these trained weight files are not present, the StrapCheck backend automatically operates in **Demonstration Mode** (`is_demo_mode: true`) and never fabricates trained model outputs.
