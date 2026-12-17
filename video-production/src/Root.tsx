import React from "react";
import { Composition, Still } from "remotion";
import { StrapCheckDemo } from "./StrapCheckDemo";
import { StrapCheckThumbnail } from "./StrapCheckThumbnail";
import { StrapCheckTrailer } from "./StrapCheckTrailer";
import { FPS, HEIGHT, WIDTH } from "./types";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="StrapCheckDemo"
        component={StrapCheckDemo}
        durationInFrames={3600}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="StrapCheckTrailer"
        component={StrapCheckTrailer}
        durationInFrames={900}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Still
        id="StrapCheckThumbnail"
        component={StrapCheckThumbnail}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
