import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Mo } from "../components/Mo";
import { HighlightedText } from "../components/TextHighlighter";
import { snapOut } from "../motion";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, CtaScene as CtaData } from "../types";

export const CtaScene: React.FC<{ scene: CtaData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const logoP = snapOut(frame / 10);
  const line1P = snapOut((frame - 16) / 12);
  const line2P = snapOut((frame - 28) / 12);
  const pop = spring({ frame: frame - 38, fps, config: { damping: 16, stiffness: 150 } });
  const subP = snapOut((frame - 48) / 12);

  const brandDisplay = brand?.name || "mrb.motion";
  const showLockup = scene.horizon !== false;
  const horizonTop = vertical ? "39.5%" : "40%";
  const titleLines = scene.title.split("\n");
  const hasHighlight = /\{\{[^}]+\}\}/.test(scene.title);

  const brandNode =
    brandDisplay.toLowerCase().includes("mrb") ? (
      <>
        <span>mrb</span>
        <span style={{ color: t.clay }}>.</span>
        <span>motion</span>
      </>
    ) : (
      brandDisplay
    );

  return (
    <Background brand={brand}>
      {showLockup ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: horizonTop,
            height: 2,
            background: t.line,
          }}
        />
      ) : null}

      {/* Mo centered sitting cleanly ON the horizon line */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: vertical ? "60.5%" : "60%",
          marginBottom: -10,
          transform: `translate3d(-50%, ${interpolate(logoP, [0, 1], [-18, 0])}px, 0)`,
          opacity: logoP,
        }}
      >
        <Mo size={vertical ? 290 : square ? 185 : 210} mode="idle" showGroundShadow={false} />
      </div>

      {/* Lower section below horizon line */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          padding: `0 ${pad}px`,
          paddingTop: vertical ? 810 : square ? 470 : 480,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: vertical ? 30 : 20,
          }}
        >
          <div
            style={{
              fontFamily: t.fonts.display,
              fontWeight: 700,
              fontSize: vertical ? 104 : square ? 74 : 86,
              letterSpacing: "-0.04em",
              color: t.text,
              opacity: logoP,
              marginBottom: vertical ? 6 : 0,
            }}
          >
            {brandNode}
          </div>

          <div
            style={{
              fontFamily: t.fonts.display,
              fontSize: vertical ? 44 : square ? 34 : 40,
              lineHeight: 1.48,
              color: t.text,
              maxWidth: vertical ? 880 : 1040,
              whiteSpace: "pre-line",
            }}
          >
            {!hasHighlight && titleLines.length >= 2 ? (
              <>
                <div style={{ fontWeight: 500, color: "#66635A", opacity: line1P }}>
                  {titleLines[0]}
                </div>
                <div style={{ fontWeight: 700, color: t.text, opacity: line2P }}>
                  {titleLines.slice(1).join("\n")}
                </div>
              </>
            ) : hasHighlight ? (
              <div style={{ fontWeight: 700, opacity: line1P }}>
                <HighlightedText text={scene.title} variant={scene.highlight || "accent"} delay={16} brand={brand} />
              </div>
            ) : (
              <div style={{ fontWeight: 700, opacity: line1P }}>{scene.title}</div>
            )}
          </div>

          {scene.button ? (
            <div
              style={{
                marginTop: vertical ? 14 : 10,
                background: t.clay,
                color: "#FFFFFF",
                fontFamily: t.fonts.display,
                fontWeight: 700,
                fontSize: vertical ? 42 : square ? 34 : 36,
                padding: vertical ? "26px 66px" : "20px 52px",
                borderRadius: 999,
                transform: `scale(${pop})`,
                opacity: pop,
              }}
            >
              {scene.button}
            </div>
          ) : null}

          {scene.subtitle ? (
            <div
              style={{
                marginTop: 6,
                fontFamily: t.fonts.display,
                fontWeight: 500,
                fontSize: vertical ? 30 : 26,
                color: "#66635A",
                opacity: subP,
              }}
            >
              {scene.subtitle}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
