import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneHeader, ThemedBackground } from "../components/VideoElements";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, AssetsScene as AssetsSceneData, BrandConfig } from "../types";

/** Visual asset grid showcase scene: animates newly created SVG stickers, brand logos, and waveform icons. */
export const AssetsScene: React.FC<{
  scene: AssetsSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const count = scene.items.length;
  const cols = vertical ? 2 : square ? 2 : count <= 3 ? count : count <= 4 ? 2 : 3;

  return (
    <ThemedBackground brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 70 : 60,
        }}
      >
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: vertical ? 24 : square ? 22 : 28,
          }}
        >
          {scene.items.map((item, i) => {
            const enter = spring({
              frame: frame - (6 + i * 6),
              fps,
              config: { damping: 15, stiffness: 130 },
            });
            const bob = Math.sin((frame + i * 10) / 14) * 5;

            return (
              <div
                key={i}
                style={{
                  opacity: enter,
                  transform: `translateY(${interpolate(enter, [0, 1], [28, 0]) + bob}px) scale(${0.9 + 0.1 * enter})`,
                  background: "#F7F6F1",
                  borderRadius: 28,
                  padding: vertical ? "28px 24px" : square ? "24px 22px" : "30px 28px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 18,
                }}
              >
                <div
                  style={{
                    width: vertical ? 132 : square ? 112 : 140,
                    height: vertical ? 132 : square ? 112 : 140,
                    borderRadius: 26,
                    background: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 16,
                  }}
                >
                  <Img
                    src={staticFile(item.image)}
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                </div>
                <div
                  style={{
                    fontFamily: t.fonts.display,
                    fontWeight: 800,
                    fontSize: vertical ? 30 : square ? 25 : 30,
                    color: item.accent || t.text,
                    textAlign: "center",
                    lineHeight: 1.15,
                  }}
                >
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </ThemedBackground>
  );
};
