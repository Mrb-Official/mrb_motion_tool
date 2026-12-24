import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MotionAccents, SceneHeader, ThemedBackground } from "../components/VideoElements";
import { hexToRgba, resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, ChartScene as ChartSceneData } from "../types";

/** Borderless kinetic bar chart scene: big title + large animated bars & values (no small notes). */
export const ChartScene: React.FC<{
  scene: ChartSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const maxVal = Math.max(1, ...scene.bars.map((b) => b.value));
  const useHorizontal = scene.layout === "horizontal" || vertical || scene.bars.length > 5;
  const unit = scene.unit ?? "";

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
            background: "#F7F6F1",
            borderRadius: 32,
            padding: vertical ? "42px 34px" : square ? "36px 32px" : "46px 50px",
          }}
        >
          {useHorizontal ? (
            <div style={{ display: "flex", flexDirection: "column", gap: vertical ? 32 : 24 }}>
              {scene.bars.map((bar, i) => {
                const p = spring({
                  frame: frame - (8 + i * 7),
                  fps,
                  config: { damping: 18, stiffness: 110 },
                });
                const pct = (bar.value / maxVal) * 100 * p;
                const fill = bar.highlight ? t.clay : i % 2 === 0 ? t.charcoal : t.violet;
                const valText = bar.displayValue ?? `${Math.round(bar.value * p)}${unit}`;

                return (
                  <div key={i} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        fontFamily: t.fonts.display,
                        fontSize: vertical ? 36 : 28,
                        fontWeight: 800,
                        color: t.text,
                      }}
                    >
                      <span>{bar.label}</span>
                      <span style={{ color: bar.highlight ? t.clayDark : t.muted }}>{valText}</span>
                    </div>
                    <div style={{ height: vertical ? 38 : 28, borderRadius: 16, background: "#E7E4DA" }}>
                      <div
                        style={{
                          width: `${Math.max(6, pct)}%`,
                          height: "100%",
                          borderRadius: 16,
                          background: fill,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${scene.bars.length}, minmax(0, 1fr))`,
                gap: square ? 24 : 38,
                alignItems: "end",
                height: square ? 360 : 420,
                paddingTop: 32,
                borderBottom: `3px solid ${t.line}`,
              }}
            >
              {scene.bars.map((bar, i) => {
                const p = spring({
                  frame: frame - (8 + i * 7),
                  fps,
                  config: { damping: 18, stiffness: 110 },
                });
                const barH = interpolate((bar.value / maxVal) * p, [0, 1], [16, square ? 250 : 300]);
                const fill = bar.highlight ? t.clay : i % 2 === 0 ? t.charcoal : t.violet;
                const valText = bar.displayValue ?? `${Math.round(bar.value * p)}${unit}`;

                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      height: "100%",
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: t.fonts.display,
                        fontWeight: 800,
                        fontSize: square ? 32 : 38,
                        color: bar.highlight ? t.clayDark : t.text,
                        opacity: p,
                      }}
                    >
                      {valText}
                    </div>
                    <div
                      style={{
                        width: "72%",
                        maxWidth: 150,
                        height: barH,
                        borderRadius: "20px 20px 8px 8px",
                        background: fill,
                        boxShadow: bar.highlight ? `0 18px 34px -14px ${hexToRgba(t.clay, 0.5)}` : undefined,
                      }}
                    />
                    <div
                      style={{
                        fontFamily: t.fonts.display,
                        fontWeight: 700,
                        fontSize: square ? 24 : 28,
                        color: t.text,
                        paddingBottom: 16,
                        textAlign: "center",
                      }}
                    >
                      {bar.label}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </ThemedBackground>
  );
};
