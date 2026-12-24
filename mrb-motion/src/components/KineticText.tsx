import React from "react";
import { interpolate } from "remotion";
import { snapOut, useSnapInOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig, KineticTextPreset } from "../types";

export type KineticTextProps = {
  text: string;
  preset?: KineticTextPreset;
  delay?: number;
  enterFrames?: number;
  exitFrames?: number;
  durationInFrames?: number;
  disableExit?: boolean;
  fontSize?: number;
  color?: string;
  brand?: BrandConfig;
  style?: React.CSSProperties;
};

/**
 * Reusable text coming-and-going motion primitive (`mask-reveal`, `snap-up`, `word-pop`,
 * `typewriter`, `split-slide`, `flip-drop`) using fast-in / direct-stop / fast-out curves.
 */
export const KineticText: React.FC<KineticTextProps> = ({
  text,
  preset = "mask-reveal",
  delay = 0,
  enterFrames = 14,
  exitFrames = 10,
  durationInFrames,
  disableExit = false,
  fontSize = 64,
  color,
  brand,
  style,
}) => {
  const t = resolveTheme(brand);
  const { enter, exit, frame, durationInFrames: total } = useSnapInOut({
    delay,
    enterFrames,
    exitFrames,
    durationInFrames,
    disableExit,
  });

  const cleanText = text.replace(/\{\{([^}]+)\}\}/g, "$1");
  const baseStyle: React.CSSProperties = {
    fontFamily: t.fonts.display,
    fontWeight: 800,
    fontSize,
    lineHeight: 1.08,
    letterSpacing: "-0.03em",
    color: color || t.text,
    ...style,
  };

  if (preset === "mask-reveal") {
    const y = interpolate(enter, [0, 1], [115, 0]) - interpolate(exit, [0, 1], [0, 115]);
    return (
      <div style={{ overflow: "hidden", display: "inline-block" }}>
        <div style={{ ...baseStyle, transform: `translate3d(0, ${y}%, 0)` }}>{cleanText}</div>
      </div>
    );
  }

  if (preset === "snap-up") {
    const y = interpolate(enter, [0, 1], [54, 0]) - interpolate(exit, [0, 1], [0, 54]);
    const opacity = Math.min(1, enter * 2) * (1 - exit);
    return <div style={{ ...baseStyle, opacity, transform: `translate3d(0, ${y}px, 0)` }}>{cleanText}</div>;
  }

  if (preset === "flip-drop") {
    const y = interpolate(enter, [0, 1], [-60, 0]) + interpolate(exit, [0, 1], [0, 60]);
    const opacity = Math.min(1, enter * 2) * (1 - exit);
    return <div style={{ ...baseStyle, opacity, transform: `translate3d(0, ${y}px, 0)` }}>{cleanText}</div>;
  }

  if (preset === "word-pop") {
    const words = cleanText.split(/\s+/).filter(Boolean);
    return (
      <div style={{ ...baseStyle, display: "flex", flexWrap: "wrap", gap: "0.28em" }}>
        {words.map((word, idx) => {
          const wp = snapOut((frame - (delay + idx * 3)) / 9);
          const y = interpolate(wp, [0, 1], [28, 0]) - interpolate(exit, [0, 1], [0, 36]);
          const opacity = Math.min(1, wp * 2) * (1 - exit);
          return (
            <span key={idx} style={{ display: "inline-block", opacity, transform: `translate3d(0, ${y}px, 0)` }}>
              {word}
            </span>
          );
        })}
      </div>
    );
  }

  if (preset === "split-slide") {
    const words = cleanText.split(/\s+/).filter(Boolean);
    return (
      <div style={{ ...baseStyle, display: "flex", flexWrap: "wrap", gap: "0.28em" }}>
        {words.map((word, idx) => {
          const dir = idx % 2 === 0 ? -1 : 1;
          const wp = snapOut((frame - (delay + idx * 2)) / 10);
          const x = interpolate(wp, [0, 1], [dir * 60, 0]) + interpolate(exit, [0, 1], [0, dir * 80]);
          const opacity = Math.min(1, wp * 2) * (1 - exit);
          return (
            <span key={idx} style={{ display: "inline-block", opacity, transform: `translate3d(${x}px, 0, 0)` }}>
              {word}
            </span>
          );
        })}
      </div>
    );
  }

  const visibleCharsIn = Math.floor(enter * cleanText.length);
  const exitStart = Math.max(delay + enterFrames, total - exitFrames);
  const exitChars = disableExit ? 0 : Math.floor(exit * cleanText.length);
  const count = frame >= exitStart ? Math.max(0, cleanText.length - exitChars) : visibleCharsIn;
  const blink = Math.floor(frame / 10) % 2 === 0 ? 1 : 0;

  return (
    <div style={{ ...baseStyle, display: "inline-flex", alignItems: "center" }}>
      <span>{cleanText.slice(0, count)}</span>
      <span
        style={{
          display: "inline-block",
          width: Math.max(6, fontSize * 0.14),
          height: "0.9em",
          background: t.clay,
          marginLeft: 6,
          opacity: count > 0 || frame < exitStart ? blink : 0,
        }}
      />
    </div>
  );
};
