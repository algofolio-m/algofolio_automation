import React from "react";
import { Composition } from "remotion";
import { SketchnoteVideo, VideoProps } from "./SketchnoteVideo";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ShortVideo"
      component={SketchnoteVideo}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={900}
      calculateMetadata={({ props }) => ({ durationInFrames: (props as VideoProps).durationInFrames || 900 })}
    />
    <Composition
      id="LongVideo"
      component={SketchnoteVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={3600}
      calculateMetadata={({ props }) => ({ durationInFrames: (props as VideoProps).durationInFrames || 3600 })}
    />
  </>
);
