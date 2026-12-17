import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Scene01Intro } from "./scenes/Scene01Intro";
import { Scene03Dashboard } from "./scenes/Scene03Dashboard";
import { Scene04Scanner } from "./scenes/Scene04Scanner";
import { Scene06IoT } from "./scenes/Scene06IoT";
import { Scene07Emergency } from "./scenes/Scene07Emergency";
import { Scene09Outro } from "./scenes/Scene09Outro";
import { COLORS } from "./types";

export const StrapCheckTrailer: React.FC = () => {
  const frame = useCurrentFrame();
  const volume = interpolate(frame, [0, 30, 840, 900], [0, 0.9, 0.9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.midnight }}>
      <Audio src={staticFile("audio/mixed_master.mp3")} volume={volume} />

      <Sequence from={0} durationInFrames={150}>
        <Scene01Intro />
      </Sequence>
      <Sequence from={150} durationInFrames={150}>
        <Scene03Dashboard />
      </Sequence>
      <Sequence from={300} durationInFrames={180}>
        <Scene04Scanner />
      </Sequence>
      <Sequence from={480} durationInFrames={140}>
        <Scene06IoT />
      </Sequence>
      <Sequence from={620} durationInFrames={140}>
        <Scene07Emergency />
      </Sequence>
      <Sequence from={760} durationInFrames={140}>
        <Scene09Outro />
      </Sequence>
    </AbsoluteFill>
  );
};
