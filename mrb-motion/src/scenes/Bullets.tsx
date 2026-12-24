import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { SceneHeader } from "../components/VideoElements";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, BulletsScene as BulletsData } from "../types";

export const BulletsScene: React.FC<{ scene: BulletsData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const n = scene.bullets.length;
  const span = Math.max(fps, Math.floor(scene.durationInFrames * 0.72));
  const step = span / Math.max(1, n);
  const out = interpolate(frame, [scene.durationInFrames - 8, scene.durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });

  const itemSize = vertical ? 54 : square ? 40 : n > 4 ? 44 : 50;

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          opacity: out,
          paddingBottom: vertical ? 90 : square ? 60 : 70,
        }}
      >
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />
        <div style={{ display: "flex", flexDirection: "column", gap: vertical ? 28 : 24 }}>
          {scene.bullets.map((b, i) => {
            const p = spring({
              frame: frame - (10 + i * step),
              fps,
              config: { damping: 18, stiffness: 120 },
            });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-46, 0])}px)`,
                  background: "#F7F6F1",
                  borderRadius: 24,
                  padding: vertical ? "30px 34px" : "24px 34px",
                }}
              >
                <div
                  style={{
                    flex: "0 0 auto",
                    width: 24,
                    height: 24,
                    background: i % 2 === 0 ? t.clay : t.clayDark,
                    transform: `rotate(${45 + interpolate(p, [0, 1], [-45, 0])}deg)`,
                    borderRadius: 5,
                  }}
                />
                <div style={{ fontSize: itemSize, lineHeight: 1.25, fontWeight: 700, color: t.text }}>{b}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
