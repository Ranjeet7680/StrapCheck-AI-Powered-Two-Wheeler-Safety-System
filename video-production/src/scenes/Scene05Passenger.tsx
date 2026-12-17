import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DemoBadge } from "../components/DemoBadge";
import { VideoFrameStage } from "../components/MotionHUD";
import { COLORS, SCENE_WINDOWS } from "../types";

export const Scene05Passenger: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [15, 45], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <VideoFrameStage
        videoFile="scene05_passenger.mp4"
        durationInFrames={SCENE_WINDOWS.s5.duration}
        zoomFrom={1.0}
        zoomTo={1.04}
      />
      <DemoBadge label="Rider + Pillion Passenger Verification" tone="blue" topLabel="Guided Pre-Ride Checklist" />

      <div
        style={{
          position: "absolute",
          bottom: 138,
          right: 118,
          padding: "16px 24px",
          borderRadius: 18,
          backgroundColor: "rgba(17, 24, 39, 0.92)",
          border: `1.5px solid ${COLORS.blue}`,
          opacity: op,
          zIndex: 35,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.blue }}>DUAL-RIDER PROTECTION</div>
        <div style={{ fontSize: 19, fontWeight: 600, color: COLORS.text, marginTop: 4 }}>
          Rider & Pillion Helmet + Strap + Manual Fit Confirmed
        </div>
      </div>
    </AbsoluteFill>
  );
};
