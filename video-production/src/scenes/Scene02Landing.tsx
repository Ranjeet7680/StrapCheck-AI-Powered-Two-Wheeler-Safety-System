import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DemoBadge } from "../components/DemoBadge";
import { VideoFrameStage } from "../components/MotionHUD";
import { COLORS, SCENE_WINDOWS } from "../types";

export const Scene02Landing: React.FC = () => {
  const frame = useCurrentFrame();
  const cardOpacity = interpolate(frame, [10, 35, 160, 190], [0, 1, 1, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <VideoFrameStage
        videoFile="scene02_landing.mp4"
        durationInFrames={SCENE_WINDOWS.s2.duration}
        zoomFrom={1.0}
        zoomTo={1.04}
      />
      <DemoBadge label="Live Web App • Landing & Pre-Ride Simulator" tone="blue" topLabel="React + TypeScript + FastAPI" />

      <div
        style={{
          position: "absolute",
          top: 124,
          right: 120,
          padding: "18px 28px",
          borderRadius: 18,
          backgroundColor: "rgba(8, 13, 23, 0.90)",
          border: `1.5px solid ${COLORS.green}`,
          opacity: cardOpacity,
          zIndex: 35,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.green, letterSpacing: "0.08em" }}>
          PREVENTIVE ROAD SAFETY
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, color: COLORS.text, marginTop: 4 }}>
          Introducing StrapCheck AI
        </div>
      </div>
    </AbsoluteFill>
  );
};
