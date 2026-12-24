import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, Word } from "../types";

/** Brand-aware word-timed captions supporting 16:9, 9:16, and 1:1. */
export const Captions: React.FC<{ words: Word[]; aspect: Aspect; brand?: BrandConfig }> = ({
  words,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = resolveTheme(brand);
  if (!words || words.length === 0) return null;

  const sec = frame / fps;
  const { vertical, square } = sizes(aspect);
  const chunkSize = vertical ? 3 : square ? 4 : 5;
  const fontSize = vertical ? 62 : square ? 44 : 50;

  if (sec < words[0].start - 0.15) return null;

  let active = 0;
  for (let i = 0; i < words.length; i++) {
    if (words[i].start <= sec) active = i;
  }
  const chunkStart = Math.floor(active / chunkSize) * chunkSize;
  const chunk = words.slice(chunkStart, chunkStart + chunkSize);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: vertical ? 72 : square ? 48 : 52,
        display: "flex",
        justifyContent: "center",
        padding: "0 48px",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: vertical ? 12 : 10,
          background: "#FFFFFF",
          borderRadius: 22,
          padding: vertical ? "16px 26px" : "12px 24px",
          boxShadow: "0 16px 36px -16px rgba(31,30,29,.2)",
          fontFamily: t.fonts.body,
          fontWeight: 700,
          fontSize,
          lineHeight: 1.25,
        }}
      >
        {chunk.map((w, i) => {
          const isActive = chunkStart + i === active;
          return (
            <span
              key={chunkStart + i}
              style={{
                padding: "2px 14px",
                borderRadius: 12,
                color: isActive ? "#fff" : t.text,
                background: isActive ? t.clayDark : "transparent",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
