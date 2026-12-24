import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type SearchBarAnimProps = {
  query: string;
  buttonLabel?: string;
  typeStart?: number;
  typeFrames?: number;
  submitFrame?: number;
  brand?: BrandConfig;
  compact?: boolean;
};

/** 10. Standalone AI prompt / search bar typing fast and snapping an Enter/Submit press. */
export const SearchBarAnim: React.FC<SearchBarAnimProps> = ({
  query,
  buttonLabel = "Generate",
  typeStart = 6,
  typeFrames = 28,
  submitFrame = 40,
  brand,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);
  const enter = snapOut(frame / 10);
  const typedP = Math.max(0, Math.min(1, (frame - typeStart) / Math.max(1, typeFrames)));
  const count = Math.floor(typedP * query.length);
  const blink = Math.floor(frame / 10) % 2 === 0 ? 1 : 0;

  const btnPress =
    frame >= submitFrame && frame < submitFrame + 8
      ? interpolate(frame, [submitFrame, submitFrame + 4, submitFrame + 8], [1, 0.9, 1])
      : 1;

  return (
    <div
      style={{
        opacity: Math.min(1, enter * 2),
        transform: `translate3d(0, ${interpolate(enter, [0, 1], [36, 0])}px, 0)`,
        background: "#FFFFFF",
        border: `3px solid ${frame >= submitFrame ? t.clay : t.line}`,
        borderBottom: `8px solid ${frame >= submitFrame ? t.clayDark : "#D3CEC0"}`,
        borderRadius: 24,
        padding: compact ? "12px 14px 12px 22px" : "14px 16px 14px 28px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        width: "100%",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1, minWidth: 0 }}>
        <svg width={compact ? 26 : 30} height={compact ? 26 : 30} viewBox="0 0 24 24" fill="none" stroke={t.clay} strokeWidth="3">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
        </svg>
        <div
          style={{
            fontFamily: t.fonts.display,
            fontWeight: 700,
            fontSize: compact ? 24 : 32,
            color: t.text,
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          {query.slice(0, count)}
          <span
            style={{
              display: "inline-block",
              width: 4,
              height: "0.95em",
              background: t.clay,
              verticalAlign: "-0.14em",
              marginLeft: 4,
              opacity: frame < submitFrame ? blink : 0,
            }}
          />
        </div>
      </div>

      <div
        style={{
          background: t.clay,
          color: "#FFFFFF",
          fontFamily: t.fonts.display,
          fontWeight: 800,
          fontSize: compact ? 22 : 26,
          padding: compact ? "12px 20px" : "14px 28px",
          borderRadius: 16,
          borderBottom: `5px solid ${t.clayDark}`,
          transform: `scale(${btnPress})`,
          flexShrink: 0,
        }}
      >
        {buttonLabel}
      </div>
    </div>
  );
};
