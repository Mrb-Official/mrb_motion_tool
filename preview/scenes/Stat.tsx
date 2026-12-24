import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MotionAccents, SceneHeader, ThemedBackground } from "../components/VideoElements";
import { formatAnimatedMetric, hexToRgba, resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, StatScene as StatSceneData, StatsScene as StatsSceneData } from "../types";

/** Hero big-number motion-graphic callout (`type: "stat"`): SVG gauge ring + huge animated figure. */
export const StatScene: React.FC<{
  scene: StatSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const count = spring({ frame: frame - 6, fps, config: { damping: 200 }, durationInFrames: 34 });
  const ring = spring({ frame: frame - 4, fps, config: { damping: 22, stiffness: 90 } });
  const labelPop = spring({ frame: frame - 14, fps, config: { damping: 18, stiffness: 120 } });

  const gaugeSize = vertical ? 300 : square ? 220 : 300;
  const r = gaugeSize * 0.42;
  const circ = 2 * Math.PI * r;
  const strokeOffset = circ * (1 - 0.82 * ring);

  return (
    <ThemedBackground brand={brand}>
      <MotionAccents aspect={aspect} brand={brand} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 90 : 60,
        }}
      >
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} marginBottom={vertical ? 48 : 40} />

        <div
          style={{
            display: "flex",
            flexDirection: vertical ? "column" : "row",
            alignItems: vertical ? "flex-start" : "center",
            gap: vertical ? 44 : square ? 40 : 72,
          }}
        >
          {/* Animated SVG Motion Gauge */}
          <div style={{ position: "relative", width: gaugeSize, height: gaugeSize, flexShrink: 0 }}>
            <svg width={gaugeSize} height={gaugeSize} viewBox={`0 0 ${gaugeSize} ${gaugeSize}`}>
              <circle
                cx={gaugeSize / 2}
                cy={gaugeSize / 2}
                r={r}
                fill="none"
                stroke="#EFECE3"
                strokeWidth={vertical ? 26 : 24}
              />
              <circle
                cx={gaugeSize / 2}
                cy={gaugeSize / 2}
                r={r}
                fill="none"
                stroke={t.clay}
                strokeWidth={vertical ? 26 : 24}
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={strokeOffset}
                transform={`rotate(-90 ${gaugeSize / 2} ${gaugeSize / 2})`}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: t.fonts.display,
                fontWeight: 800,
                fontSize: vertical ? 44 : 40,
                color: t.clayDark,
              }}
            >
              {scene.delta || "▲"}
            </div>
          </div>

          <div>
            <div
              style={{
                fontFamily: t.fonts.display,
                fontWeight: 800,
                fontSize: vertical ? 156 : square ? 124 : 176,
                lineHeight: 0.95,
                letterSpacing: "-0.05em",
                color: t.text,
              }}
            >
              {formatAnimatedMetric(scene.value, count)}
            </div>

            <div
              style={{
                marginTop: 24,
                fontSize: vertical ? 46 : square ? 36 : 48,
                fontWeight: 700,
                color: t.muted,
                lineHeight: 1.22,
                maxWidth: vertical ? 920 : 880,
                opacity: labelPop,
                transform: `translateY(${interpolate(labelPop, [0, 1], [20, 0])}px)`,
              }}
            >
              {scene.label}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </ThemedBackground>
  );
};

/** Borderless kinetic stat grid (`type: "stats"`): big figures + animated top bars. */
export const StatsScene: React.FC<{
  scene: StatsSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const accents = [t.clay, t.violet, t.amber];
  const cols = vertical ? 1 : Math.min(scene.items.length, square ? 2 : 3);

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
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: vertical ? 26 : square ? 24 : 34,
          }}
        >
          {scene.items.map((item, i) => {
            const p = spring({
              frame: frame - (8 + i * 8),
              fps,
              config: { damping: 200 },
              durationInFrames: 26,
            });
            return (
              <div
                key={i}
                style={{
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [34, 0])}px)`,
                  background: "#F7F6F1",
                  borderRadius: 28,
                  padding: vertical ? "36px 34px" : square ? "34px 28px" : "42px 38px",
                }}
              >
                <div
                  style={{
                    width: 72 * p,
                    height: 10,
                    borderRadius: 5,
                    background: accents[i % 3],
                    marginBottom: vertical ? 20 : 28,
                  }}
                />
                <div
                  style={{
                    fontFamily: t.fonts.display,
                    fontWeight: 800,
                    fontSize: vertical ? 88 : square ? 74 : 100,
                    letterSpacing: "-0.05em",
                    lineHeight: 1,
                    color: t.text,
                  }}
                >
                  {formatAnimatedMetric(item.value, p)}
                </div>
                <div
                  style={{
                    marginTop: 14,
                    fontSize: vertical ? 36 : square ? 28 : 34,
                    fontWeight: 600,
                    color: t.muted,
                    lineHeight: 1.25,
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
