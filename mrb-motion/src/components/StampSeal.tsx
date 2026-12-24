import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type StampSealProps = {
  label: string;
  delay?: number;
  rotate?: number;
  color?: string;
  fontSize?: number;
  brand?: BrandConfig;
};

/** 12. Slam-onto-canvas rotating stamp badge (`APPROVED`, `NEW`, `50% OFF`, `LIVE`). */
export const StampSeal: React.FC<StampSealProps> = ({
  label,
  delay = 14,
  rotate = -7,
  color,
  fontSize = 38,
  brand,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);
  const c = color || t.clayDark;
  const p = snapOut((frame - delay) / 10);

  if (frame < delay) return null;

  const scale = interpolate(p, [0, 1], [1.75, 1]);
  const opacity = Math.min(1, p * 2.5);

  return (
    <div
      style={{
        display: "inline-block",
        border: `5px solid ${c}`,
        borderRadius: 16,
        padding: "10px 26px",
        color: c,
        background: "#FFFFFF",
        fontFamily: t.fonts.display,
        fontWeight: 800,
        fontSize,
        letterSpacing: "0.08em",
        opacity,
        transform: `rotate(${rotate}deg) scale(${scale})`,
        boxShadow: "0 14px 28px -18px rgba(31,30,29,.25)",
      }}
    >
      {label.toUpperCase()}
    </div>
  );
};
