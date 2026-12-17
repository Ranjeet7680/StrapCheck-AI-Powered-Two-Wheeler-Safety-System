import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DemoBadge } from "../components/DemoBadge";
import { VideoFrameStage } from "../components/MotionHUD";
import { COLORS, SCENE_WINDOWS } from "../types";

export const Scene08Analytics: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [10, 35], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <VideoFrameStage
        videoFile="scene08_analytics_fleet.mp4"
        durationInFrames={SCENE_WINDOWS.s8.duration}
        zoomFrom={1.0}
        zoomTo={1.04}
      />
      <DemoBadge
        label="Fleet Management & Real DB Safety Analytics"
        tone="green"
        topLabel="Consent-Based Commercial Compliance + CSV Export"
      />

      <div
        style={{
          position: "absolute",
          bottom: 138,
          right: 118,
          padding: "16px 24px",
          borderRadius: 18,
          backgroundColor: "rgba(17, 24, 39, 0.92)",
          border: `1.5px solid ${COLORS.green}`,
          opacity: op,
          zIndex: 35,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.green }}>ORGANIZATION INSIGHTS</div>
        <div style={{ fontSize: 18, fontWeight: 600, color: COLORS.text, marginTop: 4 }}>
          Helmet Compliance • Strap Verification • Fleet Reports
        </div>
      </div>
    </AbsoluteFill>
  );
};
