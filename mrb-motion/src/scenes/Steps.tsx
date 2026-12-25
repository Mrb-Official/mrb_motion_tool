import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { SceneHeader } from "../components/VideoElements";
import { expoOut, snapOut } from "../motion";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, StepsScene as StepsData } from "../types";

export const StepsScene: React.FC<{ scene: StepsData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const count = scene.steps.length;

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 70 : 40,
        }}
      >
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />

        <div
          style={{
            display: "flex",
            flexDirection: vertical ? "column" : "row",
            gap: vertical ? 18 : square ? 18 : 22,
          }}
        >
          {scene.steps.map((step, i) => {
            const delay = 5 + i * 6;
            const enter = snapOut((frame - delay) / 10);
            const bar = expoOut((frame - (delay + 3)) / 18);
            const isFinal = i === count - 1;

            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  opacity: enter,
                  transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
                  background: "#FFFFFF",
                  border: `2.5px solid ${isFinal ? t.clay : t.line}`,
                  borderRadius: 24,
                  padding: vertical ? "24px 26px" : square ? "22px 20px" : "28px 26px",
                  display: "flex",
                  flexDirection: vertical ? "row" : "column",
                  alignItems: vertical ? "center" : "flex-start",
                  gap: vertical ? 22 : 18,
                }}
              >
                <div
                  style={{
                    flex: "0 0 auto",
                    width: vertical ? 58 : square ? 52 : 60,
                    height: vertical ? 58 : square ? 52 : 60,
                    borderRadius: 14,
                    background: isFinal ? t.clay : t.charcoal,
                    color: "#FFFFFF",
                    fontFamily: t.fonts.display,
                    fontWeight: 800,
                    fontSize: vertical ? 26 : 24,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: t.fonts.display,
                      fontWeight: 700,
                      fontSize: vertical ? 32 : square ? 24 : 28,
                      lineHeight: 1.22,
                      color: t.text,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {step.title}
                  </div>
                  {step.detail ? (
                    <div
                      style={{
                        marginTop: 6,
                        fontFamily: t.fonts.display,
                        fontWeight: 500,
                        fontSize: vertical ? 22 : 18,
                        lineHeight: 1.35,
                        color: t.muted,
                      }}
                    >
                      {step.detail}
                    </div>
                  ) : null}
                  <div
                    style={{
                      marginTop: 14,
                      height: 4,
                      width: `${100 * bar}%`,
                      borderRadius: 2,
                      background: isFinal ? t.clay : t.line,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
