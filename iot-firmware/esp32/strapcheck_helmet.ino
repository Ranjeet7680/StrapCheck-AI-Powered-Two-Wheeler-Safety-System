/**
 * StrapCheck AI — Smart Helmet ESP32 Firmware (BLE + Optional MQTT Telemetry)
 * Hardware: ESP32-WROOM / ESP32-C3 + Hall-Effect Buckle Sensor + FSR Strap Tension Sensor + MPU6050 IMU
 *
 * SAFETY NOTICE:
 * This module monitors helmet buckle closure, strap tension, battery level, and impact acceleration.
 * It NEVER interfaces with motorcycle ignition, starter relays, or engine controls.
 */

#include <Arduino.h>
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

#define BUCKLE_HALL_PIN     4   // Digital Hall sensor (LOW = magnet/buckle closed)
#define STRAP_FSR_PIN      34   // Analog Force-Sensitive Resistor for strap snugness
#define BATTERY_ADC_PIN    35   // Voltage divider ADC pin
#define LED_STATUS_PIN      2   // Built-in status LED

#define SERVICE_UUID        "7a9c1001-5b42-4d30-9f11-8e2a7c001001"
#define TELEMETRY_CHAR_UUID "7a9c1002-5b42-4d30-9f11-8e2a7c001002"

BLECharacteristic* pTelemetryChar = nullptr;
bool deviceConnected = false;
unsigned long lastPublishMs = 0;

class StrapServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer* pServer) override { deviceConnected = true; }
  void onDisconnect(BLEServer* pServer) override {
    deviceConnected = false;
    BLEDevice::startAdvertising();
  }
};

float readStrapTensionNewtons() {
  int raw = analogRead(STRAP_FSR_PIN); // 0..4095
  return (raw / 4095.0f) * 25.0f;      // Scaled 0-25 N estimate
}

int readBatteryPercent() {
  int raw = analogRead(BATTERY_ADC_PIN);
  float voltage = (raw / 4095.0f) * 4.2f * 2.0f; // 1:1 divider
  int pct = (int)(((voltage - 3.3f) / (4.2f - 3.3f)) * 100.0f);
  if (pct < 0) pct = 0;
  if (pct > 100) pct = 100;
  return pct;
}

void setup() {
  Serial.begin(115200);
  pinMode(BUCKLE_HALL_PIN, INPUT_PULLUP);
  pinMode(LED_STATUS_PIN, OUTPUT);

  BLEDevice::init("StrapCheck-Helmet-ESP32");
  BLEServer* pServer = BLEDevice::createServer();
  pServer->setCallbacks(new StrapServerCallbacks());

  BLEService* pService = pServer->createService(SERVICE_UUID);
  pTelemetryChar = pService->createCharacteristic(
    TELEMETRY_CHAR_UUID,
    BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_NOTIFY
  );
  pTelemetryChar->addDescriptor(new BLE2902());
  pService->start();

  BLEAdvertising* pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->setScanResponse(true);
  BLEDevice::startAdvertising();
  Serial.println("StrapCheck ESP32 BLE beacon active.");
}

void loop() {
  unsigned long now = millis();
  if (now - lastPublishMs >= 1000) {
    lastPublishMs = now;

    bool buckleClosed = (digitalRead(BUCKLE_HALL_PIN) == LOW);
    float tensionN = readStrapTensionNewtons();
    int batteryPct = readBatteryPercent();
    float accelG = 1.0f; // Replace with MPU6050 I2C magnitude in hardware build

    digitalWrite(LED_STATUS_PIN, buckleClosed ? HIGH : LOW);

    char jsonPayload[192];
    snprintf(
      jsonPayload,
      sizeof(jsonPayload),
      "{\"device_uid\":\"ESP32-STRAP-01\",\"buckle_closed\":%s,\"strap_tension_n\":%.1f,\"battery_percent\":%d,\"accel_g\":%.2f}",
      buckleClosed ? "true" : "false",
      tensionN,
      batteryPct,
      accelG
    );

    Serial.println(jsonPayload);
    if (deviceConnected && pTelemetryChar != nullptr) {
      pTelemetryChar->setValue((uint8_t*)jsonPayload, strlen(jsonPayload));
      pTelemetryChar->notify();
    }
  }
}
