import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";
import { Mo } from "./Mo";

export type SpeechBubbleItem = {
  text: string;
  side?: "left" | "right";
  speaker?: "mo" | "user";
};

export type SpeechBubblesProps = {
  items: SpeechBubbleItem[];
  delay?: number;
  stagger?: number;
  brand?: BrandConfig;
  compact?: boolean;
};

/** Standalone floating speech & dialogue bubbles usable over any visual without a phone shell. */
export const SpeechBubbles: React.FC<SpeechBubblesProps> = ({
  items,
  delay = 8,
  stagger = 14,
  brand,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: compact ? 18 : 22, width: "100%" }}>
      {items.map((item, idx) => {
        const p = snapOut((frame - (delay + idx * stagger)) / 11);
        const isRight = item.side === "right" || item.speaker === "user";
        const y = interpolate(p, [0, 1], [30, 0]);

        return (
          <div
            key={idx}
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: isRight ? "flex-end" : "flex-start",
              gap: 14,
              opacity: Math.min(1, p * 2),
              transform: `translate3d(0, ${y}px, 0)`,
            }}
          >
            {!isRight && item.speaker === "mo" ? <Mo size={compact ? 56 : 70} /> : null}
            <div
              style={{
                background: isRight ? t.charcoal : "#F7F6F1",
                color: isRight ? "#FFFFFF" : t.text,
                borderBottom: `6px solid ${isRight ? "#141312" : "#D3CEC0"}`,
                borderRadius: 24,
                borderBottomLeftRadius: isRight ? 24 : 6,
                borderBottomRightRadius: isRight ? 6 : 24,
                padding: compact ? "16px 22px" : "20px 28px",
                fontFamily: isRight ? t.fonts.display : t.fonts.body,
                fontWeight: 700,
                fontSize: compact ? 26 : 32,
                lineHeight: 1.25,
                maxWidth: "82%",
              }}
            >
              {item.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};
