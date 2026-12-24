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
 * Reusable inline text highlighter asset (`marker`, `underline`, `box`, `pill`, `strike`, `bracket`).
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
    const active = p > 0.45;
    return (
      <span
        style={{
          position: "relative",
          display: "inline-block",
          padding: "2px 18px",
          borderRadius: 14,
          color: active ? "#FFFFFF" : t.text,
          ...style,
        }}
      >
        <span
          style={{
            position: "absolute",
            inset: 0,
            width: `${p * 100}%`,
            background: accent,
            borderRadius: 14,
            zIndex: 0,
          }}
        />
        <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
      </span>
    );
  }

  if (variant === "box") {
    return (
      <span
        style={{
          position: "relative",
          display: "inline-block",
          padding: "4px 16px",
          ...style,
        }}
      >
        <span
          style={{
            position: "absolute",
            inset: 0,
            border: `4px solid ${accent}`,
            borderRadius: 10,
            clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
            pointerEvents: "none",
          }}
        />
        <span>{children}</span>
      </span>
    );
  }

  if (variant === "strike") {
    return (
      <span
        style={{
          position: "relative",
          display: "inline-block",
          color: p > 0.5 ? t.muted : t.text,
          ...style,
        }}
      >
        <span>{children}</span>
        <span
          style={{
            position: "absolute",
            left: -4,
            top: "52%",
            height: 7,
            width: `calc(${p * 100}% + 8px)`,
            background: accent,
            borderRadius: 4,
            transform: "rotate(-2deg)",
          }}
        />
      </span>
    );
  }

  const offset = (1 - p) * 24;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, ...style }}>
      <span style={{ color: accent, fontWeight: 800, opacity: p, transform: `translateX(${-offset}px)` }}>[</span>
      <span>{children}</span>
      <span style={{ color: accent, fontWeight: 800, opacity: p, transform: `translateX(${offset}px)` }}>]</span>
    </span>
  );
};

/** Parse inline `{{phrase}}` segments and apply TextHighlighter automatically for script.json strings. */
export const HighlightedText: React.FC<{
  text: string;
  variant?: HighlightStyle;
  delay?: number;
  brand?: BrandConfig;
}> = ({ text, variant = "marker", delay = 10, brand }) => {
  const parts = text.split(/(\{\{[^}]+\}\})/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("{{") && part.endsWith("}}")) {
          return (
            <TextHighlighter key={idx} variant={variant} delay={delay + idx * 3} brand={brand}>
              {part.slice(2, -2)}
            </TextHighlighter>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
