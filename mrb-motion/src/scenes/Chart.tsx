import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { SceneHeader } from "../components/VideoElements";
import { expoOut, snapOut } from "../motion";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, ChartScene as ChartData } from "../types";

export const ChartScene: React.FC<{ scene: ChartData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const maxVal = Math.max(1, ...scene.bars.map((b) => b.value));
  const isHorizontal = scene.layout === "horizontal" || vertical;
  const maxTrackHeight = square ? 260 : 320;
  const cardIn = snapOut((frame - 2) / 10);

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
            opacity: cardIn,
            background: "#FFFFFF",
            border: `2.5px solid ${t.line}`,
            borderRadius: 24,
            overflow: "hidden",
          }}
        >
          {scene.unit || scene.note ? (
            <div
              style={{
                background: "#F4F2EA",
                borderBottom: `2px solid ${t.line}`,
                padding: "12px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontFamily: t.fonts.display,
                fontWeight: 700,
                fontSize: vertical ? 20 : 18,
                color: t.muted,
              }}
            >
              <span>{scene.unit || ""}</span>
              <span>{scene.note || ""}</span>
            </div>
          ) : null}

          <div style={{ padding: vertical ? "30px 26px" : square ? "26px 26px" : "36px 38px" }}>
            {isHorizontal ? (
              <div style={{ display: "flex", flexDirection: "column", gap: vertical ? 26 : 22 }}>
                {scene.bars.map((bar, i) => {
                  const pct = (bar.value / maxVal) * 100;
                  const p = expoOut((frame - (6 + i * 5)) / 24);
                  const valText = bar.displayValue || `${Math.round(bar.value * p)}${scene.unit || ""}`;
                  const fill = bar.highlight ? t.clay : i % 2 === 0 ? t.charcoal : "#9E978B";

                  return (
                    <div key={i} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                        <div
                          style={{
                            fontFamily: t.fonts.display,
                            fontWeight: 700,
                            fontSize: vertical ? 28 : 24,
                            color: bar.highlight ? t.clayDark : t.text,
                          }}
                        >
                          {bar.label}
                        </div>
                        <div
                          style={{
                            fontFamily: t.fonts.display,
                            fontWeight: 800,
                            fontSize: vertical ? 30 : 26,
                            color: bar.highlight ? t.clayDark : t.text,
                          }}
                        >
                          {valText}
                        </div>
                      </div>
                      <div
                        style={{
                          height: vertical ? 24 : 22,
                          borderRadius: 10,
                          background: "#F4F2EA",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${pct * p}%`,
                            background: fill,
                            borderRadius: 10,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: "flex", gap: 28, alignItems: "flex-end" }}>
                {scene.bars.map((bar, i) => {
                  const ratio = bar.value / maxVal;
                  const p = expoOut((frame - (6 + i * 5)) / 24);
                  const valText = bar.displayValue || `${Math.round(bar.value * p)}${scene.unit || ""}`;
                  const fill = bar.highlight ? t.clay : i % 2 === 0 ? t.charcoal : "#9E978B";

                  return (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 12,
                        borderBottom: `2px solid ${t.line}`,
                        paddingBottom: 14,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: t.fonts.display,
                          fontWeight: 800,
                          fontSize: square ? 28 : 34,
                          color: bar.highlight ? t.clayDark : t.text,
                        }}
                      >
                        {valText}
                      </div>
                      <div
                        style={{
                          width: "76%",
                          height: Math.max(18, maxTrackHeight * ratio * p),
                          background: fill,
                          borderRadius: "14px 14px 4px 4px",
                        }}
                      />
                      <div
                        style={{
                          fontFamily: t.fonts.display,
                          fontWeight: 700,
                          fontSize: square ? 22 : 24,
                          color: t.text,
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
        </div>
      </AbsoluteFill>
    </Background>
  );
};
