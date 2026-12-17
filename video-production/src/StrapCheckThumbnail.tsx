import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { BrandMarkSVG } from "./components/MotionHUD";
import { COLORS } from "./types";

export const StrapCheckThumbnail: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.midnight }}>
      <Img
        src={staticFile("assets/00_strapcheck_header_banner.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 42,
          left: 64,
          display: "inline-flex",
          alignItems: "center",
          gap: 16,
          padding: "12px 24px",
          borderRadius: 18,
          backgroundColor: "rgba(8, 13, 23, 0.88)",
          border: `1.5px solid ${COLORS.green}`,
        }}
      >
        <BrandMarkSVG size={44} />
        <div style={{ fontFamily: "Inter, sans-serif", color: COLORS.text, fontSize: 22, fontWeight: 700 }}>
          AI Helmet & Chin-Strap Safety Demo <span style={{ color: COLORS.green }}>• 1080p</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
