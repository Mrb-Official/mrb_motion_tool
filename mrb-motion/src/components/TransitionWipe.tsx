import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { expoInOut, snapIn, snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type TransitionWipeVariant = "slash" | "shutters" | "iris" | "whip" | "curtain";

export type TransitionWipeProps = {
  variant?: TransitionWipeVariant;
  /** Frames at start of scene to uncover incoming frame. */
  inFrames?: number;
  /** Frames at end of scene to wipe over outgoing frame. */
  outFrames?: number;
  color?: string;
  brand?: BrandConfig;
};

/** Fast geometric scene transition overlay (`curtain`, `slash`, `shutters`, `iris`, `whip`). */
export const TransitionWipe: React.FC<TransitionWipeProps> = ({
  variant = "slash",
  inFrames = 14,
  outFrames = 14,
  color,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = resolveTheme(brand);
  const fill = color || t.clay;

  const isOpening = frame < inFrames;
  const outStart = durationInFrames - outFrames;
  const isClosing = frame >= outStart;

  if (!isOpening && !isClosing) return null;

  const p = isOpening
    ? 1 - snapOut(frame / Math.max(1, inFrames))
    : snapIn((frame - outStart) / Math.max(1, outFrames));

  if (p <= 0.001) return null;

  if (variant === "curtain") {
    const prog = isOpening
      ? expoInOut(frame / Math.max(1, inFrames))
      : expoInOut((frame - outStart) / Math.max(1, outFrames));
    const xPct = isOpening ? interpolate(prog, [0, 1], [0, -102]) : interpolate(prog, [0, 1], [102, 0]);
    return (
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 40, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: fill,
            transform: `translate3d(${xPct}%, 0, 0)`,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (variant === "shutters") {
    const h = p * 52;
    return (
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 40 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${h}%`, background: t.charcoal }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${h}%`, background: fill }} />
      </AbsoluteFill>
    );
  }

  if (variant === "iris") {
    const radius = interpolate(p, [0, 1], [120, 0]);
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          zIndex: 40,
          background: fill,
          clipPath: `circle(${100 - radius}% at 50% 50%)`,
          opacity: p > 0.05 ? 1 : 0,
        }}
      />
    );
  }

  if (variant === "whip") {
    const x = isOpening ? interpolate(p, [0, 1], [-105, 0]) : interpolate(p, [0, 1], [105, 0]);
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          zIndex: 40,
          background: fill,
          transform: `translate3d(${x}%, 0, 0)`,
        }}
      />
    );
  }

  // slash
  const coverPct = p * 100;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 40, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: "-20%",
          background: fill,
          transform: `translate3d(${isOpening ? -100 + coverPct : 100 - coverPct}%, 0, 0) skewX(-12deg)`,
        }}
      />
    </AbsoluteFill>
  );
};
