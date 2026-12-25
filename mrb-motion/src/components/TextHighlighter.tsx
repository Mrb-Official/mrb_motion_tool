import React from "react";
import { useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { hexToRgba, resolveTheme } from "../theme";
import type { BrandConfig, HighlightStyle } from "../types";

export type TextHighlighterProps = {
  children: React.ReactNode;
  variant?: HighlightStyle;
  delay?: number;
  durationInFrames?: number;
  color?: string;
  brand?: BrandConfig;
  style?: React.CSSProperties;
};

/**
 * Reusable inline text highlighter (`marker`, `underline`, `box`, `pill`, `strike`, `bracket`, `accent`).
 * Animates fast and stops cleanly using `snapOut`.
 */
export const TextHighlighter: React.FC<TextHighlighterProps> = ({
  children,
  variant = "marker",
  delay = 8,
  durationInFrames = 14,
  color,
  brand,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);
  const accent = color || (variant === "marker" ? t.amber : t.clay);
  const p = snapOut((frame - delay) / Math.max(1, durationInFrames));

  if (variant === "accent") {
    return (
      <span style={{ color: color || t.clay, fontWeight: 800, ...style }}>
        {children}
      </span>
    );
  }

  if (variant === "marker") {
    return (
      <span style={{ position: "relative", display: "inline-block", padding: "0 10px", ...style }}>
        <span
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: "8%",
            height: "44%",
            width: `${p * 100}%`,
            background: hexToRgba(accent, 0.36),
            borderRadius: 6,
            zIndex: 0,
          }}
        />
        <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
      </span>
    );
  }

  if (variant === "underline") {
    return (
      <span style={{ position: "relative", display: "inline-block", paddingBottom: 6, ...style }}>
        <span>{children}</span>
        <span
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            height: 8,
            width: `${p * 100}%`,
            background: accent,
            borderRadius: 4,
          }}
        />
      </span>
    );
  }

  if (variant === "pill") {
    return (
      <span
        style={{
          display: "inline-block",
          background: accent,
          color: "#FFFFFF",
          borderRadius: 999,
          padding: "2px 20px",
          transform: `scale(${0.86 + 0.14 * p})`,
          opacity: Math.min(1, p * 2.5),
          ...style,
        }}
      >
        {children}
      </span>
    );
  }

  if (variant === "box") {
    return (
      <span
        style={{
          display: "inline-block",
          border: `4px solid ${accent}`,
          borderRadius: 14,
          padding: "0 14px",
          background: hexToRgba(accent, 0.08),
          transform: `scale(${0.9 + 0.1 * p})`,
          ...style,
        }}
      >
        {children}
      </span>
    );
  }

  if (variant === "strike") {
    return (
      <span style={{ position: "relative", display: "inline-block", color: t.clay, ...style }}>
        <span>{children}</span>
        <span
          style={{
            position: "absolute",
            left: "-2%",
            top: "52%",
            height: 7,
            width: `${p * 104}%`,
            background: t.text,
            borderRadius: 4,
          }}
        />
      </span>
    );
  }

  // bracket
  const shift = (1 - p) * 18;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, ...style }}>
      <span style={{ color: accent, fontWeight: 900, transform: `translateX(${-shift}px)`, opacity: p }}>[</span>
      <span>{children}</span>
      <span style={{ color: accent, fontWeight: 900, transform: `translateX(${shift}px)`, opacity: p }}>]</span>
    </span>
  );
};

/** Helper: parses inline `{{highlight}}` segments cleanly inside any headline string. */
export const HighlightedText: React.FC<{
  text: string;
  variant?: HighlightStyle;
  delay?: number;
  color?: string;
  brand?: BrandConfig;
}> = ({ text, variant = "marker", delay = 8, color, brand }) => {
  const parts = text.split(/(\{\{[^}]+\}\})/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("{{") && part.endsWith("}}")) {
          return (
            <TextHighlighter
              key={idx}
              variant={variant}
              delay={delay + idx * 3}
              color={color}
              brand={brand}
            >
              {part.slice(2, -2)}
            </TextHighlighter>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
