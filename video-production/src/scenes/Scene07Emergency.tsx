import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DemoBadge } from "../components/DemoBadge";
import { VideoFrameStage } from "../components/MotionHUD";
import { COLORS, SCENE_WINDOWS } from "../types";

export const Scene07Emergency: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [10, 35], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <VideoFrameStage
        videoFile="scene07_sos.mp4"
        durationInFrames={SCENE_WINDOWS.s7.duration}
        zoomFrom={1.0}
        zoomTo={1.05}
      />
      <DemoBadge
        label="Emergency SOS & Possible Crash Alert • Demo Simulation"
        tone="red"
        topLabel="Distinguishes sensor anomaly from confirmed crash"
      />

      <div
        style={{
          position: "absolute",
          bottom: 138,
          right: 118,
          padding: "16px 24px",
          borderRadius: 18,
          backgroundColor: "rgba(30, 12, 18, 0.92)",
          border: `1.5px solid ${COLORS.red}`,
          opacity: op,
          zIndex: 35,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.red }}>SOS & INDIA 112 READY</div>
        <div style={{ fontSize: 18, fontWeight: 600, color: COLORS.text, marginTop: 4 }}>
          10s Cancellation Countdown • Consent-Based GPS Sharing
        </div>
      </div>
    </AbsoluteFill>
  );
};
