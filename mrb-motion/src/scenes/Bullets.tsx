import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { BulletsScene as B } from "../types";
import { Background } from "../components/Background";
import { sizes, theme } from "../theme";

export const BulletsScene: React.FC<{ scene: B; aspect: "16:9" | "9:16" }> = ({ scene, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical } = sizes(aspect);

  const n = scene.bullets.length;
  // spread the bullets across the first ~75% of the scene
  const span = Math.max(fps, Math.floor(scene.durationInFrames * 0.75));
  const step = span / Math.max(1, n);

  const head = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 22 });
  const out = interpolate(frame, [scene.durationInFrames - 8, scene.durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });

  const itemSize = vertical ? 50 : n > 4 ? 42 : 48;

  return (
    <Background>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          opacity: out,
          paddingBottom: vertical ? 340 : 150,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 800,
            fontSize: vertical ? 66 : 70,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            opacity: head,
            transform: `translateY(${interpolate(head, [0, 1], [30, 0])}px)`,
            marginBottom: vertical ? 56 : 52,
          }}
        >
          {scene.title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: vertical ? 30 : 26 }}>
          {scene.bullets.map((b, i) => {
            const p = spring({
              frame: frame - (14 + i * step),
              fps,
              config: { damping: 200 },
              durationInFrames: 20,
            });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 26,
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-40, 0])}px)`,
                  background: theme.panel,
                  border: `2px solid ${theme.line}`,
                  borderRadius: 20,
                  padding: vertical ? "26px 30px" : "22px 32px",
                  boxShadow: "0 16px 36px -24px rgba(31,30,29,.35)",
                }}
              >
                <div
                  style={{
                    flex: "0 0 auto",
                    width: 22,
                    height: 22,
                    marginTop: itemSize * 0.42,
                    background: theme.clay,
                    transform: "rotate(45deg) scale(.85)",
                    borderRadius: 3,
                  }}
                />
                <div style={{ fontSize: itemSize, lineHeight: 1.3, fontWeight: 500 }}>{b}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
