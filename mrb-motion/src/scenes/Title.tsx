import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { KineticText } from "../components/KineticText";
import { Mo } from "../components/Mo";
import { HighlightedText } from "../components/TextHighlighter";
import { titleSize } from "../components/fit";
import { snapOut } from "../motion";
import { hexToRgba, resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, TitleScene as TitleData } from "../types";

export const TitleScene: React.FC<{ scene: TitleData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const hasFastMotion = Boolean(scene.motion || scene.textMotion || scene.highlight);
  const enter = (delay: number) =>
    hasFastMotion
      ? snapOut((frame - delay) / 12)
      : spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 120 } });
  const rise = (delay: number) => interpolate(enter(delay), [0, 1], [44, 0]);
  const line = enter(8);
  const out = interpolate(frame, [scene.durationInFrames - 8, scene.durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });
  const pulse = 1 + Math.sin(frame / 14) * 0.04;
  const computedFontSize = titleSize(scene.title.replace(/\{\{|\}\}/g, ""), vertical) * (vertical ? 1.08 : square ? 0.92 : 1.08);
  const hasInlineHighlight = /\{\{[^}]+\}\}/.test(scene.title);

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          opacity: out,
          paddingBottom: vertical ? 150 : square ? 70 : 80,
        }}
      >
        {scene.textMotion && !hasInlineHighlight ? (
          <KineticText
            text={scene.title}
            preset={scene.textMotion}
            durationInFrames={scene.durationInFrames}
            fontSize={computedFontSize}
            brand={brand}
            style={{ maxWidth: vertical ? 920 : 1220 }}
          />
        ) : (
          <div
            style={{
              fontFamily: t.fonts.display,
              fontWeight: 800,
              fontSize: computedFontSize,
              lineHeight: 1.03,
              letterSpacing: "-0.035em",
              color: t.text,
              maxWidth: vertical ? 920 : 1220,
              opacity: enter(2),
              transform: `translateY(${rise(2)}px)`,
            }}
          >
            {hasInlineHighlight ? (
              <HighlightedText text={scene.title} variant={scene.highlight || "marker"} delay={10} brand={brand} />
            ) : (
              scene.title
            )}
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 42 }}>
          <div
            style={{
              height: 12,
              width: (vertical ? 240 : 280) * line,
              background: t.clay,
              borderRadius: 6,
            }}
          />
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 4,
              background: t.amber,
              transform: `scale(${enter(12)}) rotate(45deg)`,
            }}
          />
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: t.violet,
              transform: `scale(${enter(15)})`,
            }}
          />
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          right: vertical ? pad : pad + 20,
          bottom: vertical ? 140 : square ? 90 : 120,
          opacity: out * enter(10),
          transform: `scale(${enter(10)})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -28,
            borderRadius: "50%",
            border: `4px dashed ${hexToRgba(t.clay, 0.32)}`,
            transform: `scale(${pulse}) rotate(${frame}deg)`,
          }}
        />
        <Mo size={vertical ? 240 : square ? 200 : 280} />
      </div>
    </Background>
  );
};
