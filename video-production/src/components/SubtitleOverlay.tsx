import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { SUBTITLE_CUES } from "../subtitlesData";
import { COLORS } from "../types";

export const SubtitleOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const active = SUBTITLE_CUES.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const fadeIn = interpolate(frame, [active.startFrame, active.startFrame + 8], [0, 1], {
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [active.endFrame - 8, active.endFrame], [1, 0], {
    extrapolateLeft: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 42,
        left: 120,
        right: 120,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: Math.min(fadeIn, fadeOut),
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: 1380,
          padding: "14px 28px",
          borderRadius: 16,
          backgroundColor: "rgba(8, 13, 23, 0.86)",
          border: "1px solid rgba(34, 197, 94, 0.35)",
          boxShadow: "0 12px 30px rgba(0, 0, 0, 0.5)",
          fontFamily: "Inter, system-ui, sans-serif",
          fontSize: 24,
          lineHeight: 1.4,
          fontWeight: 500,
          color: COLORS.text,
          textAlign: "center",
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
