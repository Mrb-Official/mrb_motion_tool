import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { snapIn, snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type ZoomSpotlightProps = {
  /** Target scale when zoomed in (e.g. 1.38). */
  scale?: number;
  /** Offset in px relative to center to keep target region framed cleanly. */
  focusX?: number;
  focusY?: number;
  zoomInStart?: number;
  zoomOutStart?: number;
  zoomFrames?: number;
  showFocusRing?: boolean;
  brand?: BrandConfig;
  children: React.ReactNode;
};

/** 2. Fast zoom-in & pan onto a region of a BrowserWindow or UI card, then snappy zoom back out. */
export const ZoomSpotlight: React.FC<ZoomSpotlightProps> = ({
  scale = 1.42,
  focusX = 0,
  focusY = 0,
  zoomInStart = 28,
  zoomOutStart = 76,
  zoomFrames = 14,
  showFocusRing = true,
  brand,
  children,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);

  const zIn = snapOut((frame - zoomInStart) / Math.max(1, zoomFrames));
  const zOut = snapIn((frame - zoomOutStart) / Math.max(1, zoomFrames));
  const active = Math.max(0, zIn - zOut);

  const curScale = interpolate(active, [0, 1], [1, scale]);
  const curX = interpolate(active, [0, 1], [0, focusX]);
  const curY = interpolate(active, [0, 1], [0, focusY]);

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div
        style={{
          transform: `translate3d(${curX}px, ${curY}px, 0) scale(${curScale})`,
          transformOrigin: "center center",
          willChange: "transform",
        }}
      >
        {children}
      </div>

      {showFocusRing && active > 0.05 ? (
        <div
          style={{
            position: "absolute",
            inset: -8,
            border: `3px solid ${t.clay}`,
            borderRadius: 24,
            opacity: active * 0.7,
            pointerEvents: "none",
          }}
        />
      ) : null}
    </div>
  );
};
