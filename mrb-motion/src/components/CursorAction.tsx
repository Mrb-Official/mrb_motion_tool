import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { hexToRgba, resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type CursorActionProps = {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  moveStart?: number;
  moveFrames?: number;
  clickFrame?: number;
  size?: number;
  brand?: BrandConfig;
};

/** 1. Animated pointer cursor moving fast (`snapOut`) to `(toX, toY)` with click press + ripple rings. */
export const CursorAction: React.FC<CursorActionProps> = ({
  fromX,
  fromY,
  toX,
  toY,
  moveStart = 8,
  moveFrames = 16,
  clickFrame = 28,
  size = 44,
  brand,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);

  const move = snapOut((frame - moveStart) / Math.max(1, moveFrames));
  const x = interpolate(move, [0, 1], [fromX, toX]);
  const y = interpolate(move, [0, 1], [fromY, toY]);

  const clickProgress = frame >= clickFrame ? snapOut((frame - clickFrame) / 14) : 0;
  const pressScale =
    frame >= clickFrame && frame < clickFrame + 6
      ? interpolate(frame, [clickFrame, clickFrame + 3, clickFrame + 6], [1, 0.78, 1])
      : 1;

  const enterOpacity = snapOut((frame - moveStart) / 6);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", zIndex: 20 }}>
      {/* Expanding click ripple rings at target coordinates */}
      {frame >= clickFrame ? (
        <>
          <div
            style={{
              position: "absolute",
              left: toX - 36,
              top: toY - 36,
              width: 72,
              height: 72,
              borderRadius: "50%",
              border: `4px solid ${t.clay}`,
              opacity: 1 - clickProgress,
              transform: `scale(${0.25 + clickProgress * 1.15})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: toX - 24,
              top: toY - 24,
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: hexToRgba(t.clay, 0.25),
              opacity: 1 - clickProgress,
              transform: `scale(${0.3 + clickProgress * 0.9})`,
            }}
          />
        </>
      ) : null}

      {/* Crisp pointer SVG */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        style={{
          position: "absolute",
          left: x,
          top: y,
          opacity: enterOpacity,
          transform: `scale(${pressScale})`,
          transformOrigin: "4px 4px",
          filter: "drop-shadow(0 8px 14px rgba(31,30,29,.25))",
        }}
      >
        <path
          d="M6 4L30 17.5L18.5 20.5L13.5 31L6 4Z"
          fill={t.charcoal}
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
