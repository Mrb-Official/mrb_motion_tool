import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { SceneHeader } from "../components/VideoElements";
import { expoOut, snapOut } from "../motion";
import { formatAnimatedMetric, resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, StatScene as StatData, StatsScene as StatsData } from "../types";

export const StatScene: React.FC<{ scene: StatData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const cardIn = snapOut((frame - 2) / 10);
  const ringSweep = expoOut((frame - 6) / 28);
  const metricIn = expoOut((frame - 4) / 26);
  const displayed = formatAnimatedMetric(scene.value, metricIn);

  const ringSize = vertical ? 310 : square ? 250 : 300;
  const stroke = vertical ? 14 : 13;
  const radius = (ringSize - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - 0.82 * ringSweep);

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
            transform: `translateY(${interpolate(cardIn, [0, 1], [18, 0])}px)`,
            background: "#FFFFFF",
            border: `2.5px solid ${t.line}`,
            borderRadius: 24,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              background: "#F4F2EA",
              borderBottom: `2px solid ${t.line}`,
              padding: "14px 24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#D5D0C3" }} />
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#D5D0C3" }} />
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#D5D0C3" }} />
            </div>
            {scene.delta ? (
              <div
                style={{
                  background: "#FDF3EE",
                  border: `1.5px solid ${t.clay}`,
                  color: t.clayDark,
                  fontFamily: t.fonts.display,
                  fontWeight: 700,
                  fontSize: vertical ? 22 : 18,
                  padding: "4px 14px",
                  borderRadius: 999,
                }}
              >
                {scene.delta}
              </div>
            ) : null}
          </div>

          <div
            style={{
              padding: vertical ? "48px 34px" : square ? "34px 30px" : "44px 48px",
              display: "flex",
              flexDirection: vertical ? "column" : "row",
              alignItems: "center",
              justifyContent: "center",
              gap: vertical ? 32 : 52,
            }}
          >
            <div style={{ position: "relative", width: ringSize, height: ringSize, flexShrink: 0 }}>
              <svg width={ringSize} height={ringSize} style={{ transform: "rotate(-90deg)" }}>
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke={t.line}
                  strokeWidth={stroke}
                />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke={t.clay}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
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
                  fontSize: vertical ? 82 : square ? 68 : 80,
                  letterSpacing: "-0.04em",
                  color: t.text,
                }}
              >
                {displayed}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: vertical ? "center" : "flex-start",
                textAlign: vertical ? "center" : "left",
                gap: 14,
              }}
            >
              <div
                style={{
                  fontFamily: t.fonts.display,
                  fontWeight: 800,
                  fontSize: vertical ? 38 : square ? 30 : 38,
                  lineHeight: 1.2,
                  color: t.text,
                }}
              >
                {scene.label}
              </div>
              {scene.caption ? (
                <div
                  style={{
                    fontFamily: t.fonts.display,
                    fontWeight: 600,
                    fontSize: vertical ? 24 : 22,
                    lineHeight: 1.35,
                    color: t.muted,
                    maxWidth: 460,
                  }}
                >
                  {scene.caption}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </Background>
  );
};

export const StatsScene: React.FC<{ scene: StatsData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const items = scene.items.slice(0, 4);
  const cols = vertical ? 1 : items.length <= 3 ? items.length : 2;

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
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: vertical ? 22 : square ? 20 : 26,
          }}
        >
          {items.map((item, i) => {
            const delay = 5 + i * 5;
            const enter = snapOut((frame - delay) / 10);
            const numP = expoOut((frame - delay) / 24);
            const isHero = i === 0;

            return (
              <div
                key={i}
                style={{
                  opacity: enter,
                  transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
                  background: "#FFFFFF",
                  border: `2.5px solid ${isHero ? t.clay : t.line}`,
                  borderRadius: 24,
                  padding: vertical ? "30px 28px" : square ? "24px 22px" : "34px 30px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 5,
                    borderRadius: 3,
                    background: isHero ? t.clay : t.charcoal,
                  }}
                />
                <div
                  style={{
                    fontFamily: t.fonts.display,
                    fontWeight: 800,
                    fontSize: vertical ? 64 : square ? 52 : 66,
                    lineHeight: 1.05,
                    letterSpacing: "-0.04em",
                    color: isHero ? t.clayDark : t.text,
                  }}
                >
                  {formatAnimatedMetric(item.value, numP)}
                </div>
                <div
                  style={{
                    fontFamily: t.fonts.display,
                    fontWeight: 700,
                    fontSize: vertical ? 28 : square ? 22 : 26,
                    lineHeight: 1.25,
                    color: t.muted,
                  }}
                >
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
