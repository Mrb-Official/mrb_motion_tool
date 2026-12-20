import React from "react";
import { Composition } from "remotion";
import { sizes } from "../mrb-motion/src/theme";
import { PreviewVideo } from "./PreviewVideo";
import type { PreviewProps } from "./types";

const base = (durationInFrames: number) => ({ words: [], audio: null, durationInFrames });

const defaultProps: PreviewProps = {
  aspect: "16:9",
  fps: 30,
  captions: false,
  music: null,
  scenes: [
    {
      ...base(90),
      type: "title",
      kicker: "UI LAB / V2",
      title: "A sharper look for every frame.",
      subtitle: "Same engine. New energy.",
    },
    {
      ...base(90),
      type: "bullets",
      title: "Three things that changed",
      bullets: ["Warmer depth and texture", "Clearer type hierarchy", "Two brand-new scene types"],
    },
    {
      ...base(90),
      type: "stats",
      title: "At a glance",
      items: [
        { value: "12", label: "ready-made scenes" },
        { value: "3x", label: "faster iteration" },
        { value: "100%", label: "imported visuals" },
      ],
    },
    {
      ...base(90),
      type: "quote",
      title: "THE IDEA",
      quote: "Good motion design makes the message feel obvious.",
      by: "Mo / creative director",
    },
    {
      ...base(90),
      type: "cta",
      title: "Ready for the next cut?",
      subtitle: "Try the new scenes in your next video.",
      button: "Make a video",
    },
  ],
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Preview"
    component={PreviewVideo}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={450}
    defaultProps={defaultProps}
    calculateMetadata={({ props }) => {
      const p = props as PreviewProps;
      const s = sizes(p.aspect);
      return {
        width: s.width,
        height: s.height,
        fps: p.fps,
        durationInFrames: Math.max(30, p.scenes.reduce((sum, scene) => sum + scene.durationInFrames, 0)),
      };
    }}
  />
);
