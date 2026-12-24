import React from "react";
import { useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type RatingBadgeProps = {
  score?: string;
  label?: string;
  stars?: number;
  delay?: number;
  brand?: BrandConfig;
  compact?: boolean;
};

/** 9. Sequential animated 5-star rating strip + score + verified trust badge. */
export const RatingBadge: React.FC<RatingBadgeProps> = ({
  score = "4.9",
  label = "Verified Creators",
  stars = 5,
  delay = 6,
  brand,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);
  const cardP = snapOut((frame - delay) / 10);

  return (
    <div
      style={{
        opacity: Math.min(1, cardP * 2),
        transform: `scale(${0.9 + 0.1 * cardP})`,
        background: "#FFFFFF",
        border: `2.5px solid ${t.line}`,
        borderBottom: `8px solid #D3CEC0`,
        borderRadius: 28,
        padding: compact ? "22px 26px" : "26px 34px",
        display: "inline-flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {Array.from({ length: stars }).map((_, idx) => {
          const sp = snapOut((frame - (delay + 4 + idx * 4)) / 8);
          return (
            <svg
              key={idx}
              width={compact ? 36 : 44}
              height={compact ? 36 : 44}
              viewBox="0 0 24 24"
              fill={t.amber}
              style={{ transform: `scale(${sp})`, opacity: sp }}
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          );
        })}
        <span
          style={{
            marginLeft: 10,
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: compact ? 36 : 44,
            color: t.text,
          }}
        >
          {score}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: "50%",
            background: t.clay,
            color: "#FFFFFF",
            fontWeight: 800,
            fontSize: 18,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ✓
        </div>
        <div style={{ fontFamily: t.fonts.display, fontWeight: 700, fontSize: compact ? 24 : 28, color: t.muted }}>
          {label}
        </div>
      </div>
    </div>
  );
};
