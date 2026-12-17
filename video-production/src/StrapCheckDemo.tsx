import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { SubtitleOverlay } from "./components/SubtitleOverlay";
import { Scene01Intro } from "./scenes/Scene01Intro";
import { Scene02Landing } from "./scenes/Scene02Landing";
import { Scene03Dashboard } from "./scenes/Scene03Dashboard";
import { Scene04Scanner } from "./scenes/Scene04Scanner";
import { Scene05Passenger } from "./scenes/Scene05Passenger";
import { Scene06IoT } from "./scenes/Scene06IoT";
import { Scene07Emergency } from "./scenes/Scene07Emergency";
import { Scene08Analytics } from "./scenes/Scene08Analytics";
import { Scene09Outro } from "./scenes/Scene09Outro";
import { COLORS, SCENE_WINDOWS } from "./types";

export const StrapCheckDemo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.midnight }}>
      <Audio src={staticFile("audio/mixed_master.mp3")} />

      <Sequence from={SCENE_WINDOWS.s1.from} durationInFrames={SCENE_WINDOWS.s1.duration}>
        <Scene01Intro />
      </Sequence>
      <Sequence from={SCENE_WINDOWS.s2.from} durationInFrames={SCENE_WINDOWS.s2.duration}>
        <Scene02Landing />
      </Sequence>
      <Sequence from={SCENE_WINDOWS.s3.from} durationInFrames={SCENE_WINDOWS.s3.duration}>
        <Scene03Dashboard />
      </Sequence>
      <Sequence from={SCENE_WINDOWS.s4.from} durationInFrames={SCENE_WINDOWS.s4.duration}>
        <Scene04Scanner />
      </Sequence>
      <Sequence from={SCENE_WINDOWS.s5.from} durationInFrames={SCENE_WINDOWS.s5.duration}>
        <Scene05Passenger />
      </Sequence>
      <Sequence from={SCENE_WINDOWS.s6.from} durationInFrames={SCENE_WINDOWS.s6.duration}>
        <Scene06IoT />
      </Sequence>
      <Sequence from={SCENE_WINDOWS.s7.from} durationInFrames={SCENE_WINDOWS.s7.duration}>
        <Scene07Emergency />
      </Sequence>
      <Sequence from={SCENE_WINDOWS.s8.from} durationInFrames={SCENE_WINDOWS.s8.duration}>
        <Scene08Analytics />
      </Sequence>
      <Sequence from={SCENE_WINDOWS.s9.from} durationInFrames={SCENE_WINDOWS.s9.duration}>
        <Scene09Outro />
      </Sequence>

      <SubtitleOverlay />
    </AbsoluteFill>
  );
};
