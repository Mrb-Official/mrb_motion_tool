import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type SplitWipeProps = {
  width?: number;
  height?: number;
  before: React.ReactNode;
  after: React.ReactNode;
  delay?: number;
  durationInFrames?: number;
  brand?: BrandConfig;
};

/** 6. Interactive-style Before/After sliding wipe divider with terracotta handle knob. */
export const SplitWipe: React.FC<SplitWipeProps> = ({
  width = 1040,
  height = 380,
  before,
  after,
  delay = 10,
  durationInFrames = 38,
  brand,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);
  const p = snapOut((frame - delay) / Math.max(1, durationInFrames));
  const pct = interpolate(p, [0, 1], [14, 86]);

  return (
    <div
      style={{
        width,
        height,
        position: "relative",
        borderRadius: 28,
        overflow: "hidden",
        border: `2.5px solid ${t.line}`,
        background: "#FFFFFF",
      }}
    >
      {/* Base layer: Before */}
      <div style={{ position: "absolute", inset: 0 }}>{before}</div>

      {/* Revealed layer: After */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: `inset(0 ${100 - pct}% 0 0)`,
        }}
      >
        {after}
      </div>

      {/* Sliding terracotta divider line + handle */}
      <div
        style={{
          position: "absolute",
          left: `${pct}%`,
          top: 0,
          bottom: 0,
          width: 6,
          marginLeft: -3,
          background: t.clay,
          zIndex: 5,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: t.clayDark,
            border: "4px solid #FFFFFF",
            color: "#FFFFFF",
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ⇄
        </div>
      </div>
    </div>
  );
};
