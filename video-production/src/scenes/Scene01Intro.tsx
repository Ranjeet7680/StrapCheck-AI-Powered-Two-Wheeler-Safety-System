import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BrandMarkSVG } from "../components/MotionHUD";
import { COLORS } from "../types";

export const Scene01Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoScale = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const titleOpacity = interpolate(frame, [20, 50], [0, 1], { extrapolateRight: "clamp" });
  const scanY = interpolate(frame, [0, 360], [180, 900]);
  const fadeOut = interpolate(frame, [340, 360], [1, 0], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.midnight, opacity: fadeOut }}>
      {/* Background helmet hero artwork */}
      <Img
        src={staticFile("assets/01_hero_rider_pillion.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.24,
          filter: "contrast(1.1) saturate(0.9)",
        }}
      />

      {/* Dark vignette overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, rgba(8,13,23,0.55) 0%, rgba(8,13,23,0.96) 75%)",
        }}
      />

      {/* Animated Green Scanning Beam */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: scanY,
          height: 3,
          background: "linear-gradient(90deg, transparent, #22C55E, transparent)",
          boxShadow: "0 0 28px #22C55E",
        }}
      />

      {/* Center Logo & Headline */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "0 120px",
        }}
      >
        <div style={{ transform: `scale(${logoScale})` }}>
          <BrandMarkSVG size={132} />
        </div>

        <h1
          style={{
            marginTop: 28,
            fontFamily: "Space Grotesk, Inter, sans-serif",
            fontSize: 78,
            fontWeight: 700,
            color: COLORS.text,
            letterSpacing: "-0.02em",
            opacity: titleOpacity,
          }}
        >
          StrapCheck <span style={{ color: COLORS.green }}>AI</span>
        </h1>

        <p
          style={{
            marginTop: 18,
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: 34,
            fontWeight: 500,
            color: COLORS.green,
            opacity: interpolate(frame, [45, 75], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          Every journey begins with safety.
        </p>
      </div>
    </AbsoluteFill>
  );
};
