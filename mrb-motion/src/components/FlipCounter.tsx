import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type FlipCounterProps = {
  /** Sequence of values to flip through (e.g. ["₹4,999", "₹1,999", "₹999"] or ["3", "2", "1"]). */
  steps: string[];
  /** Frames each step holds before snapping to the next. */
  stepDuration?: number;
  fontSize?: number;
  highlightLast?: boolean;
  brand?: BrandConfig;
};

/** 5. Mechanical split-flap / kinetic flip number counter (`3 -> 2 -> 1`, price drops, timers). */
export const FlipCounter: React.FC<FlipCounterProps> = ({
  steps,
  stepDuration = 22,
  fontSize = 96,
  highlightLast = true,
  brand,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);
  const safeSteps = steps.length ? steps : ["0"];
  const idx = Math.min(safeSteps.length - 1, Math.floor(frame / Math.max(1, stepDuration)));
  const localFrame = frame - idx * stepDuration;
  const flipP = snapOut(localFrame / 10);
  const isLast = highlightLast && idx === safeSteps.length - 1;
  const y = interpolate(flipP, [0, 1], [-48, 0]);
  const scaleY = interpolate(flipP, [0, 1], [0.4, 1]);

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: isLast ? t.clay : "#F7F6F1",
        border: `3px solid ${isLast ? t.clayDark : t.line}`,
        borderBottom: `10px solid ${isLast ? "#964124" : "#D3CEC0"}`,
        borderRadius: 28,
        padding: "24px 44px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle mechanical split line */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          height: 2,
          background: isLast ? "rgba(255,255,255,0.22)" : "rgba(31,30,29,0.08)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          fontFamily: t.fonts.display,
          fontWeight: 800,
          fontSize,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          color: isLast ? "#FFFFFF" : t.text,
          transform: `translate3d(0, ${y}px, 0) scaleY(${scaleY})`,
          opacity: Math.min(1, flipP * 2.2),
        }}
      >
        {safeSteps[idx]}
      </div>
    </div>
  );
};
