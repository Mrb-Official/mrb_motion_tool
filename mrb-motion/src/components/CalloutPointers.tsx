import React from "react";
import { useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type CalloutPointerVariant = "curved-arrow" | "loop-circle" | "underline-swoosh" | "straight-arrow";

export type CalloutPointerProps = {
  variant?: CalloutPointerVariant;
  width?: number;
  height?: number;
  delay?: number;
  durationInFrames?: number;
  color?: string;
  strokeWidth?: number;
  brand?: BrandConfig;
  style?: React.CSSProperties;
};

/** 7. Self-drawing SVG callout pointers, loops, and curved arrows (`strokeDashoffset` + `snapOut`). */
export const CalloutPointer: React.FC<CalloutPointerProps> = ({
  variant = "curved-arrow",
  width = 160,
  height = 110,
  delay = 10,
  durationInFrames = 16,
  color,
  strokeWidth = 6,
  brand,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);
  const stroke = color || t.clay;
  const p = snapOut((frame - delay) / Math.max(1, durationInFrames));
  const pathLen = 400;
  const dashOffset = pathLen * (1 - p);

  if (variant === "loop-circle") {
    return (
      <svg width={width} height={height} viewBox="0 0 220 120" fill="none" style={{ overflow: "visible", ...style }}>
        <path
          d="M 24 62 C 18 22, 188 12, 204 58 C 216 96, 38 112, 16 64 C 8 44, 60 22, 118 22"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={620}
          strokeDashoffset={620 * (1 - p)}
        />
      </svg>
    );
  }

  if (variant === "underline-swoosh") {
    return (
      <svg width={width} height={height} viewBox="0 0 220 50" fill="none" style={{ overflow: "visible", ...style }}>
        <path
          d="M 8 34 Q 110 8 212 24"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={pathLen}
          strokeDashoffset={dashOffset}
        />
      </svg>
    );
  }

  if (variant === "straight-arrow") {
    const headOpacity = p > 0.65 ? (p - 0.65) / 0.35 : 0;
    return (
      <svg width={width} height={height} viewBox="0 0 180 60" fill="none" style={{ overflow: "visible", ...style }}>
        <path
          d="M 10 30 L 160 30"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={pathLen}
          strokeDashoffset={dashOffset}
        />
        <path
          d="M 140 12 L 166 30 L 140 48"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={headOpacity}
        />
      </svg>
    );
  }

  // curved-arrow
  const headOpacity = p > 0.65 ? (p - 0.65) / 0.35 : 0;
  return (
    <svg width={width} height={height} viewBox="0 0 180 120" fill="none" style={{ overflow: "visible", ...style }}>
      <path
        d="M 14 96 Q 68 18 160 34"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={pathLen}
        strokeDashoffset={dashOffset}
      />
      <path
        d="M 142 18 L 166 35 L 142 52"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={headOpacity}
      />
    </svg>
  );
};
