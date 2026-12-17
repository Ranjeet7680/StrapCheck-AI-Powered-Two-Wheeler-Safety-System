import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { COLORS } from "../types";

export const VideoFrameStage: React.FC<{
  videoFile: string;
  durationInFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  scanBeam?: boolean;
}> = ({ videoFile, durationInFrames, zoomFrom = 1.0, zoomTo = 1.05, scanBeam = false }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });
  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo]);
  const scanY = ((frame * 6) % 920) + 40;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.midnight, opacity: Math.min(fadeIn, fadeOut) }}>
      {/* Subtle futuristic grid backdrop */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(37,99,235,0.16), transparent 45%), radial-gradient(circle at 80% 80%, rgba(34,197,94,0.14), transparent 45%)",
        }}
      />

      {/* Framed 16:9 App Capture Window */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 88,
          right: 88,
          bottom: 120,
          borderRadius: 24,
          overflow: "hidden",
          border: "1.5px solid rgba(34, 197, 94, 0.35)",
          boxShadow: "0 28px 80px rgba(0, 0, 0, 0.72), 0 0 40px rgba(37, 99, 235, 0.16)",
          backgroundColor: COLORS.surface,
        }}
      >
        <OffthreadVideo
          src={staticFile(`recordings/${videoFile}`)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
            transformOrigin: "center center",
          }}
        />

        {scanBeam && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: scanY,
              height: 4,
              background: "linear-gradient(90deg, transparent, #22C55E, transparent)",
              boxShadow: "0 0 22px #22C55E",
              opacity: 0.75,
            }}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};

export const BrandMarkSVG: React.FC<{ size?: number }> = ({ size = 110 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
    <rect width="40" height="40" rx="12" fill="#080D17" />
    <rect x="1" y="1" width="38" height="38" rx="11" stroke="#22C55E" strokeOpacity="0.65" />
    <path
      d="M20 8C13.9 8 9 12.8 9 18.8C9 21.8 10.2 24.4 12.1 26.2L14 29.8H26L27.9 26.2C29.8 24.4 31 21.8 31 18.8C31 12.8 26.1 8 20 8Z"
      stroke="#22C55E"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M14 17.5C14 14.5 16.7 12 20 12C23.3 12 26 14.5 26 17.5V19.5H14V17.5Z"
      fill="#2563EB"
      fillOpacity="0.9"
    />
    <path
      d="M15.5 25.5L18.5 28.5L25 22"
      stroke="#22C55E"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
