import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { KineticText } from "../components/KineticText";
import { Mo } from "../components/Mo";
import { HighlightedText } from "../components/TextHighlighter";
import { expoOut, snapOut } from "../motion";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, TitleScene as TitleData } from "../types";

export const TitleScene: React.FC<{ scene: TitleData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { width, pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const hasFastMotion = Boolean(scene.motion || scene.textMotion || scene.highlight);
  const enter = (delay: number) =>
    hasFastMotion
      ? snapOut((frame - delay) / 10)
      : spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 120 } });
  const rise = (delay: number) => interpolate(enter(delay), [0, 1], [28, 0]);
  const cleanTitle = scene.title.replace(/\{\{|\}\}/g, "");
  const fontSize = vertical
    ? cleanTitle.length > 36
      ? 60
      : 68
    : square
      ? 54
      : 68;
  const hasInlineHighlight = /\{\{[^}]+\}\}/.test(scene.title);

  // Horizon line sits at ~56% from top in 9:16 (bottom 840px) matching the ideal MRB Motion reel
  const moMode = scene.moMode || (scene.highlight === "strike" ? "run" : "hop");
  const showHorizon = scene.horizon !== false;
  const horizonBottom = vertical ? 840 : square ? 210 : 220;
  const moSize = vertical ? 270 : square ? 185 : 210;

  const runProgress = Math.min(1, frame / Math.max(45, scene.durationInFrames - 6));
  const runX = interpolate(runProgress, [0, 1], [-moSize, width + 40]);
  const hopEntry = expoOut((frame - 2) / 14);
  const hopOffset = (1 - hopEntry) * -70;

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          padding: `0 ${pad}px`,
          paddingBottom: horizonBottom + (vertical ? 340 : square ? 170 : 190),
        }}
      >
        {scene.textMotion && !hasInlineHighlight ? (
          <KineticText
            text={scene.title}
            preset={scene.textMotion}
            durationInFrames={scene.durationInFrames}
            fontSize={fontSize}
            brand={brand}
            style={{ maxWidth: vertical ? 940 : 1280, textAlign: "center", whiteSpace: "pre-line" }}
          />
        ) : (
          <div
            style={{
              fontFamily: t.fonts.display,
              fontWeight: 700,
              fontSize,
              lineHeight: 1.32,
              letterSpacing: "-0.025em",
              color: t.text,
              maxWidth: vertical ? 940 : 1280,
              textAlign: "center",
              whiteSpace: "pre-line",
              opacity: enter(0),
              transform: `translateY(${rise(0)}px)`,
            }}
          >
            {hasInlineHighlight ? (
              <HighlightedText
                text={scene.title}
                variant={scene.highlight || "accent"}
                delay={Math.max(12, Math.floor(scene.durationInFrames * 0.45))}
                brand={brand}
              />
            ) : (
              scene.title
            )}
          </div>
        )}
      </AbsoluteFill>

      {showHorizon ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: horizonBottom,
            height: 2,
            background: t.line,
          }}
        />
      ) : null}

      <div
        style={{
          position: "absolute",
          bottom: horizonBottom - 8,
          left: moMode === "run" ? 0 : "50%",
          transform:
            moMode === "run"
              ? `translate3d(${runX}px, 0, 0)`
              : `translate3d(-50%, ${hopOffset}px, 0)`,
          opacity: moMode === "run" ? 1 : enter(2),
        }}
      >
        <Mo size={moSize} mode={moMode} showGroundShadow={false} />
      </div>
    </Background>
  );
};
