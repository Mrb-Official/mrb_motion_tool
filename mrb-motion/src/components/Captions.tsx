import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Word } from "../types";
import { theme } from "../theme";

export const Captions: React.FC<{ words: Word[]; aspect: "16:9" | "9:16" }> = ({ words, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!words || words.length === 0) return null;

  const t = frame / fps;
  const vertical = aspect === "9:16";
  const chunkSize = vertical ? 3 : 5;
  const fontSize = vertical ? 64 : 50;

  if (t < words[0].start - 0.15) return null;

  let active = 0;
  for (let i = 0; i < words.length; i++) {
    if (words[i].start <= t) active = i;
  }
  const chunkStart = Math.floor(active / chunkSize) * chunkSize;
  const chunk = words.slice(chunkStart, chunkStart + chunkSize);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: vertical ? 300 : 70,
        display: "flex",
        justifyContent: "center",
        padding: "0 60px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: vertical ? 14 : 12,
          background: "rgba(255,255,255,.94)",
          border: `2px solid ${theme.line}`,
          borderRadius: 22,
          padding: vertical ? "20px 28px" : "14px 26px",
          boxShadow: "0 18px 40px -22px rgba(31,30,29,.35)",
          fontFamily: theme.fonts.body,
          fontWeight: 600,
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
                padding: "0 12px",
                borderRadius: 12,
                color: isActive ? "#fff" : theme.text,
                background: isActive ? theme.clayDark : "transparent",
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
