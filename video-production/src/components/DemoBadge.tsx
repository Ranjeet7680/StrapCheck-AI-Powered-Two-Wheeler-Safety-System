import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../types";

export const DemoBadge: React.FC<{
  label: string;
  tone?: "green" | "blue" | "amber" | "red";
  topLabel?: string;
}> = ({ label, tone = "green", topLabel }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const translateY = interpolate(frame, [0, 14], [-14, 0], { extrapolateRight: "clamp" });

  const accent =
    tone === "blue"
      ? COLORS.blue
      : tone === "amber"
      ? COLORS.amber
      : tone === "red"
      ? COLORS.red
      : COLORS.green;

  return (
    <div
      style={{
        position: "absolute",
        top: 34,
        left: 48,
        right: 48,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity,
        transform: `translateY(${translateY}px)`,
        zIndex: 30,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 20px",
          borderRadius: 999,
          backgroundColor: "rgba(8, 13, 23, 0.86)",
          border: `1.5px solid ${accent}`,
          boxShadow: `0 12px 32px rgba(0,0,0,0.45)`,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: accent,
            boxShadow: `0 0 12px ${accent}`,
          }}
        />
        <span
          style={{
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: COLORS.text,
            textTransform: "uppercase",
          }}
        >
          {label}
        </span>
      </div>

      {topLabel && (
        <div
          style={{
            padding: "10px 18px",
            borderRadius: 14,
            backgroundColor: "rgba(17, 24, 39, 0.88)",
            border: "1px solid rgba(148, 163, 184, 0.3)",
            fontFamily: "Space Grotesk, Inter, sans-serif",
            fontSize: 17,
            fontWeight: 600,
            color: COLORS.muted,
          }}
        >
          {topLabel}
        </div>
      )}
    </div>
  );
};
