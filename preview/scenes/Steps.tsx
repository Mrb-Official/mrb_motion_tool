import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MotionAccents, SceneHeader, ThemedBackground } from "../components/VideoElements";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, StepsScene as StepsSceneData } from "../types";

/** Kinetic Steps scene: big title + large numbered visual blocks + animated progress connectors (zero small text). */
export const StepsScene: React.FC<{
  scene: StepsSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const count = scene.steps.length;
  const horizontal = !vertical && !square && count <= 3;

  return (
    <ThemedBackground brand={brand}>
      <MotionAccents aspect={aspect} brand={brand} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 90 : 70,
        }}
      >
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: horizontal ? `repeat(${count}, minmax(0, 1fr))` : "1fr",
            gap: vertical ? 26 : square ? 22 : 30,
          }}
        >
          {scene.steps.map((step, i) => {
            const p = spring({
              frame: frame - (8 + i * 10),
              fps,
              config: { damping: 18, stiffness: 120 },
            });
            return (
              <div
                key={i}
                style={{
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [32, 0])}px)`,
                  background: "#F7F6F1",
                  borderRadius: 28,
                  padding: horizontal ? "40px 34px" : vertical ? "34px 32px" : "28px 30px",
                  display: horizontal ? "block" : "flex",
                  alignItems: horizontal ? undefined : "center",
                  gap: horizontal ? 0 : 28,
                }}
              >
                <div
                  style={{
                    width: horizontal ? 78 : 74,
                    height: horizontal ? 78 : 74,
                    borderRadius: 22,
                    background: i === count - 1 ? t.clay : t.charcoal,
                    color: "#FFFFFF",
                    fontFamily: t.fonts.display,
                    fontWeight: 800,
                    fontSize: 40,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: horizontal ? 26 : 0,
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </div>

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontFamily: t.fonts.display,
                      fontWeight: 800,
                      fontSize: horizontal ? 38 : vertical ? 44 : 34,
                      lineHeight: 1.18,
                      color: t.text,
                    }}
                  >
                    {step.title}
                  </div>
                  <div
                    style={{
                      marginTop: 18,
                      height: 8,
                      width: `${100 * p}%`,
                      borderRadius: 4,
                      background: i === count - 1 ? t.clay : "#DFDCD2",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </ThemedBackground>
  );
};
