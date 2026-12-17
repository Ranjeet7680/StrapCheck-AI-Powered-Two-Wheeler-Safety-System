import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DemoBadge } from "../components/DemoBadge";
import { VideoFrameStage } from "../components/MotionHUD";
import { COLORS, SCENE_WINDOWS } from "../types";

export const Scene03Dashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const cardX = interpolate(frame, [20, 50], [40, 0], { extrapolateRight: "clamp" });
  const cardOp = interpolate(frame, [20, 50], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <VideoFrameStage
        videoFile="scene03_dashboard.mp4"
        durationInFrames={SCENE_WINDOWS.s3.duration}
        zoomFrom={1.0}
        zoomTo={1.06}
      />
      <DemoBadge label="Rider Dashboard • Live DB Safety Score" tone="green" topLabel="Demo Account: rider@strapcheck.demo" />

      <div
        style={{
          position: "absolute",
          bottom: 138,
          right: 118,
          padding: "16px 24px",
          borderRadius: 18,
          backgroundColor: "rgba(17, 24, 39, 0.92)",
          border: `1.5px solid ${COLORS.green}`,
          opacity: cardOp,
          transform: `translateX(${cardX}px)`,
          zIndex: 35,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.green }}>0–100 PRE-RIDE SCORE</div>
        <div style={{ fontSize: 20, fontWeight: 600, color: COLORS.text, marginTop: 4 }}>
          Helmet • Strap • Pillion • IoT Readiness
        </div>
      </div>
    </AbsoluteFill>
  );
};
