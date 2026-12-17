# ESP32 Smart Helmet Hardware Integration Guide

## Components
| Component | Pin | Purpose |
|---|---|---|
| ESP32-WROOM-32 / ESP32-C3 | — | BLE 5.0 & Wi-Fi/MQTT microcontroller |
| A3144 Hall-Effect Sensor | GPIO 4 | Detects neodymium magnet inside chin-strap buckle |
| FSR402 Force-Sensitive Resistor | GPIO 34 (ADC) | Optional strap tension estimation |
| LiPo Battery Voltage Divider | GPIO 35 (ADC) | Battery state-of-charge telemetry |
| MPU6050 IMU (I2C) | SDA 21 / SCL 22 | High-G anomaly sensing for possible crash alert |

## Safety & Isolation Boundary
- **Passive telemetry only**: StrapCheck hardware reads buckle state and impact acceleration. It never wires into motorcycle ignition, kill switches, or fuel/motor controllers.
- **Heartbeat & Low Battery**: Firmware emits a JSON packet every 1s over BLE GATT notifications (`7a9c1002-5b42-4d30-9f11-8e2a7c001002`) or MQTT topic `strapcheck/devices/{device_uid}/telemetry`.
