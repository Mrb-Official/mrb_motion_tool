import React from "react";
import { interpolate } from "remotion";
import { type SnapPreset, useSnapInOut } from "../motion";

export type SnapBoxProps = {
  preset?: SnapPreset;
  delay?: number;
  enterFrames?: number;
  exitFrames?: number;
  durationInFrames?: number;
  disableExit?: boolean;
  distance?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/** General-purpose window & asset wrapper: arrives fast, stops directly, exits fast. */
export const SnapBox: React.FC<SnapBoxProps> = ({
  preset = "whip-up",
  delay = 0,
  enterFrames = 12,
  exitFrames = 10,
  durationInFrames,
  disableExit = false,
  distance = 90,
  style,
  children,
}) => {
  const { enter, exit } = useSnapInOut({
    delay,
    enterFrames,
    exitFrames,
    durationInFrames,
    disableExit,
  });

  const opacity = Math.min(1, enter * 2.2) * (1 - exit);
  let transform = "none";
  let clipPath: string | undefined;

  if (preset === "whip-up") {
    const y = interpolate(enter, [0, 1], [distance, 0]) - interpolate(exit, [0, 1], [0, distance * 0.85]);
    transform = `translate3d(0, ${y}px, 0)`;
  } else if (preset === "drop-slam") {
    const y = interpolate(enter, [0, 1], [-distance, 0]) + interpolate(exit, [0, 1], [0, distance * 0.85]);
    transform = `translate3d(0, ${y}px, 0)`;
  } else if (preset === "whip-left") {
    const x = interpolate(enter, [0, 1], [distance * 1.4, 0]) - interpolate(exit, [0, 1], [0, distance * 1.4]);
    transform = `translate3d(${x}px, 0, 0)`;
  } else if (preset === "whip-right") {
    const x = interpolate(enter, [0, 1], [-distance * 1.4, 0]) + interpolate(exit, [0, 1], [0, distance * 1.4]);
    transform = `translate3d(${x}px, 0, 0)`;
  } else if (preset === "punch-scale") {
    const s = interpolate(enter, [0, 1], [0.84, 1]) * interpolate(exit, [0, 1], [1, 0.88]);
    transform = `scale(${s})`;
  } else if (preset === "shutter-wipe") {
    const topPct = interpolate(enter, [0, 1], [100, 0]);
    const bottomPct = interpolate(exit, [0, 1], [0, 100]);
    clipPath = `inset(${bottomPct}% 0% ${topPct}% 0% round 16px)`;
  }

  return (
    <div style={{ opacity, transform, clipPath, willChange: "transform, opacity", ...style }}>
      {children}
    </div>
  );
};
