import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DemoBadge } from "../components/DemoBadge";
import { VideoFrameStage } from "../components/MotionHUD";
import { COLORS, SCENE_WINDOWS } from "../types";

export const Scene04Scanner: React.FC = () => {
  const frame = useCurrentFrame();
  const isWarningPhase = frame < 270;
  const accent = isWarningPhase ? COLORS.red : COLORS.green;
  const calloutOp = interpolate(frame, [15, 35], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill>
      <VideoFrameStage
        videoFile="scene04_scanner.mp4"
        durationInFrames={SCENE_WINDOWS.s4.duration}
        zoomFrom={1.01}
        zoomTo={1.05}
        scanBeam
      />
      <DemoBadge
        label="AI Helmet & Chin-Strap Scanner • Prototype Demonstration Mode"
        tone={isWarningPhase ? "amber" : "green"}
        topLabel="Visual check ≠ strap tension guarantee"
      />

      {/* Animated Bounding-Box Callout Pill */}
      <div
        style={{
          position: "absolute",
          top: 128,
          right: 118,
          padding: "16px 24px",
          borderRadius: 18,
          backgroundColor: "rgba(8, 13, 23, 0.92)",
          border: `2px solid ${accent}`,
          opacity: calloutOp,
          zIndex: 35,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: accent }}>
          {isWarningPhase ? "ALERT: STRAP APPEARS UNFASTENED" : "CORRECTED: STRAP APPEARS FASTENED"}
        </div>
        <div style={{ fontSize: 18, color: COLORS.text, marginTop: 4 }}>
          {isWarningPhase
            ? "Immediate voice & visual alert triggered"
            : "Confidence verified — manual two-finger check prompted"}
        </div>
      </div>
    </AbsoluteFill>
  );
};
