import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type ToastItem = {
  title: string;
  tag?: string;
  kind?: "success" | "money" | "info" | "alert";
  icon?: string;
};

export type ToastStackProps = {
  items: ToastItem[];
  delay?: number;
  stagger?: number;
  brand?: BrandConfig;
  compact?: boolean;
};

const ICON_BY_KIND: Record<NonNullable<ToastItem["kind"]>, string> = {
  success: "✓",
  money: "₹",
  info: "★",
  alert: "!",
};

/** Floating Toast / Notification Alert Stack popping in fast with crisp status icons. */
export const ToastStack: React.FC<ToastStackProps> = ({
  items,
  delay = 4,
  stagger = 10,
  brand,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: compact ? 16 : 20, width: "100%" }}>
      {items.map((item, idx) => {
        const p = snapOut((frame - (delay + idx * stagger)) / 12);
        const x = interpolate(p, [0, 1], [90, 0]);
        const kind = item.kind || "success";
        const bgIcon =
          kind === "money" ? t.amber : kind === "info" ? t.violet : kind === "alert" ? t.charcoal : t.clay;
        const symbol = item.icon || ICON_BY_KIND[kind];

        return (
          <div
            key={idx}
            style={{
              opacity: Math.min(1, p * 2),
              transform: `translate3d(${x}px, 0, 0)`,
              background: "#FFFFFF",
              border: `2.5px solid ${t.line}`,
              borderBottom: `6px solid #D3CEC0`,
              borderRadius: 22,
              padding: compact ? "18px 22px" : "22px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 18,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div
                style={{
                  width: compact ? 44 : 52,
                  height: compact ? 44 : 52,
                  borderRadius: 15,
                  background: bgIcon,
                  color: kind === "money" ? t.charcoal : "#FFFFFF",
                  fontFamily: t.fonts.display,
                  fontWeight: 800,
                  fontSize: compact ? 24 : 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {symbol}
              </div>
              <div
                style={{
                  fontFamily: t.fonts.display,
                  fontWeight: 800,
                  fontSize: compact ? 28 : 34,
                  color: t.text,
                  lineHeight: 1.15,
                }}
              >
                {item.title}
              </div>
            </div>

            {item.tag ? (
              <div
                style={{
                  fontFamily: t.fonts.display,
                  fontWeight: 800,
                  fontSize: compact ? 20 : 24,
                  color: t.clayDark,
                  flexShrink: 0,
                }}
              >
                {item.tag}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
