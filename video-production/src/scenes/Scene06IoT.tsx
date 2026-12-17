import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DemoBadge } from "../components/DemoBadge";
import { VideoFrameStage } from "../components/MotionHUD";
import { COLORS, SCENE_WINDOWS } from "../types";

export const Scene06IoT: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = (frame % 45) / 45;

  return (
    <AbsoluteFill>
      <VideoFrameStage
        videoFile="scene06_iot.mp4"
        durationInFrames={SCENE_WINDOWS.s6.duration}
        zoomFrom={1.0}
        zoomTo={1.05}
      />
      <DemoBadge
        label="Smart Helmet IoT • Simulated ESP32 Telemetry"
        tone="blue"
        topLabel="Passive Telemetry Only — Zero Engine Cutoff"
      />

      {/* Animated Wireless BLE Signal Widget */}
      <div
        style={{
          position: "absolute",
          bottom: 138,
          right: 118,
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "16px 24px",
          borderRadius: 18,
          backgroundColor: "rgba(8, 13, 23, 0.92)",
          border: `1.5px solid ${COLORS.blue}`,
          zIndex: 35,
        }}
      >
        <svg width="86" height="44" viewBox="0 0 86 44" fill="none">
          <rect x="4" y="10" width="24" height="24" rx="7" stroke={COLORS.green} strokeWidth="2.2" />
          <text x="16" y="25" fill={COLORS.green} fontSize="9" fontWeight="bold" textAnchor="middle">ESP32</text>
          <path
            d="M34 14 C40 20, 40 24, 34 30"
            stroke={COLORS.blue}
            strokeWidth="2.2"
            opacity={interpolate(pulse, [0, 0.5, 1], [0.2, 1, 0.2])}
          />
          <path
            d="M42 10 C50 18, 50 26, 42 34"
            stroke={COLORS.green}
            strokeWidth="2.2"
            opacity={interpolate(pulse, [0, 0.7, 1], [0.1, 0.9, 0.1])}
          />
          <rect x="56" y="6" width="24" height="32" rx="5" stroke={COLORS.text} strokeWidth="2" />
          <text x="68" y="25" fill={COLORS.text} fontSize="8" fontWeight="bold" textAnchor="middle">APP</text>
        </svg>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.blue }}>BLE GATT 1 Hz STREAM</div>
          <div style={{ fontSize: 17, fontWeight: 600, color: COLORS.text }}>
            Buckle Closure • Strap Tension • Battery
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
