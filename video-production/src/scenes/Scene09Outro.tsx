import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandMarkSVG } from "../components/MotionHUD";
import { COLORS } from "../types";

const STACK_PILLS = [
  "React + TypeScript",
  "Python FastAPI",
  "YOLO + ONNX",
  "ESP32 BLE / MQTT",
  "PostgreSQL + RLS",
  "Kotlin Compose",
];

export const Scene09Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const logoSpring = spring({ frame, fps, config: { damping: 14, stiffness: 95 } });
  const glow = interpolate(frame, [0, 120, 240], [0.35, 0.85, 0.55]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.midnight,
        opacity: fadeIn,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "0 140px",
      }}
    >
      {/* Glowing radial aura */}
      <div
        style={{
          position: "absolute",
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(34,197,94,${glow * 0.25}) 0%, transparent 70%)`,
        }}
      />

      <div style={{ transform: `scale(${logoSpring})`, zIndex: 5 }}>
        <BrandMarkSVG size={120} />
      </div>

      <h1
        style={{
          marginTop: 26,
          fontFamily: "Space Grotesk, Inter, sans-serif",
          fontSize: 68,
          fontWeight: 700,
          letterSpacing: "0.06em",
          color: COLORS.text,
          zIndex: 5,
        }}
      >
        STRAPCHECK <span style={{ color: COLORS.green }}>AI</span>
      </h1>

      <p
        style={{
          marginTop: 14,
          fontFamily: "Inter, system-ui, sans-serif",
          fontSize: 32,
          fontWeight: 600,
          color: COLORS.green,
          zIndex: 5,
        }}
      >
        Strap Before You Start. Ride Safe. Save Lives.
      </p>

      {/* Technology Stack Pills */}
      <div
        style={{
          marginTop: 28,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 12,
          zIndex: 5,
        }}
      >
        {STACK_PILLS.map((tech) => (
          <span
            key={tech}
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              backgroundColor: COLORS.surface,
              border: "1px solid rgba(37, 99, 235, 0.5)",
              color: COLORS.text,
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            {tech}
          </span>
        ))}
      </div>

      <p
        style={{
          marginTop: 34,
          fontFamily: "Space Grotesk, Inter, sans-serif",
          fontSize: 24,
          fontWeight: 500,
          color: COLORS.muted,
          zIndex: 5,
        }}
      >
        Developed by <span style={{ color: COLORS.text, fontWeight: 700 }}>Ranjeet Kumar</span>
      </p>
    </AbsoluteFill>
  );
};
