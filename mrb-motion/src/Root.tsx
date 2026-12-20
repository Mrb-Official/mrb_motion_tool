import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import { sizes } from "./theme";
import type { VideoProps } from "./types";

// Shown in `npm run studio` before any video has been built.
const defaultProps: VideoProps = {
  aspect: "16:9",
  fps: 30,
  captions: true,
  music: null,
  scenes: [
    {
      type: "title",
      kicker: "MRB Motion",
      title: "Type one line. Get a video.",
      subtitle: "Run: npm run video -- examples/hello.json",
      words: [],
      audio: null,
      durationInFrames: 120,
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Video"
      component={Video}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={120}
      defaultProps={defaultProps}
      calculateMetadata={({ props }) => {
        const p = props as VideoProps;
        const s = sizes(p.aspect);
        const total = p.scenes.reduce((a, sc) => a + sc.durationInFrames, 0);
        return {
          width: s.width,
          height: s.height,
          fps: p.fps,
          durationInFrames: Math.max(30, total),
        };
      }}
    />
  );
};
