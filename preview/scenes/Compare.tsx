import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MotionAccents, SceneHeader, ThemedBackground } from "../components/VideoElements";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, CompareColumn, CompareScene as CompareSceneData } from "../types";

/** Visual A vs B Compare scene: bold title + large borderless cards + animated VS badge. */
export const CompareScene: React.FC<{
  scene: CompareSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const vsPop = spring({ frame: frame - 12, fps, config: { damping: 14, stiffness: 140 } });

  const renderColumn = (col: CompareColumn, sideIndex: number) => {
    const enter = spring({
      frame: frame - (6 + sideIndex * 10),
      fps,
      config: { damping: 18, stiffness: 120 },
    });
    const highlight = Boolean(col.highlight);

    return (
      <div
        style={{
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [32, 0])}px)`,
          background: highlight ? "#FFFFFF" : "#F5F4EE",
          border: highlight ? `3px solid ${t.clay}` : "none",
          borderBottom: highlight ? `9px solid ${t.clayDark}` : "none",
          borderRadius: 30,
          padding: vertical ? "36px 32px" : square ? "30px 28px" : "42px 38px",
          display: "flex",
          flexDirection: "column",
          gap: vertical ? 20 : 22,
          boxShadow: highlight ? "0 24px 50px -28px rgba(31,30,29,.22)" : undefined,
        }}
      >
        <div
          style={{
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: vertical ? 44 : square ? 34 : 42,
            color: highlight ? t.clayDark : t.muted,
          }}
        >
          {col.label}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: vertical ? 18 : 18 }}>
          {col.points.slice(0, 3).map((pt, idx) => {
            const rp = spring({
              frame: frame - (14 + sideIndex * 8 + idx * 6),
              fps,
              config: { damping: 200 },
              durationInFrames: 18,
            });
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  opacity: rp,
                  transform: `translateX(${interpolate(rp, [0, 1], [-18, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    flexShrink: 0,
                    background: highlight ? t.clay : "#DFDCD2",
                    color: highlight ? "#FFFFFF" : t.muted,
                    fontFamily: t.fonts.display,
                    fontWeight: 800,
                    fontSize: 20,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {highlight ? "✓" : "✕"}
                </div>
                <div
                  style={{
                    fontSize: vertical ? 36 : square ? 27 : 34,
                    lineHeight: 1.25,
                    color: highlight ? t.text : t.muted,
                    fontWeight: highlight ? 700 : 500,
                  }}
                >
                  {pt}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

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
            gridTemplateColumns: vertical ? "1fr" : "1fr 1fr",
            gap: vertical ? 30 : square ? 24 : 40,
            position: "relative",
          }}
        >
          {renderColumn(scene.left, 0)}
          {renderColumn(scene.right, 1)}

          {!vertical ? (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) scale(${vsPop})`,
                width: 66,
                height: 66,
                borderRadius: "50%",
                background: t.charcoal,
                color: "#FFFFFF",
                fontFamily: t.fonts.display,
                fontWeight: 800,
                fontSize: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 14px 28px -12px rgba(31,30,29,.4)",
              }}
            >
              VS
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </ThemedBackground>
  );
};
