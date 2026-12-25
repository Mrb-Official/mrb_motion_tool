import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { Mo } from "../components/Mo";
import { HighlightedText } from "../components/TextHighlighter";
import { snapOut } from "../motion";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, QuoteScene as QuoteData } from "../types";

export const QuoteScene: React.FC<{ scene: QuoteData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const qIn = snapOut((frame - 3) / 10);
  const byIn = snapOut((frame - 10) / 10);
  const hasHighlight = /\{\{[^}]+\}\}/.test(scene.quote);
  const horizonBottom = vertical ? 310 : 120;

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 240 : 120,
        }}
      >
        <div
          style={{
            opacity: qIn,
            transform: `translateY(${interpolate(qIn, [0, 1], [18, 0])}px)`,
            borderLeft: `5px solid ${t.clay}`,
            paddingLeft: vertical ? 28 : 34,
          }}
        >
          <div
            style={{
              fontFamily: t.fonts.display,
              fontWeight: 800,
              fontSize: vertical ? 38 : 34,
              lineHeight: 1,
              color: t.clay,
              marginBottom: 14,
            }}
          >
            “
          </div>
          <div
            style={{
              fontFamily: t.fonts.display,
              fontWeight: 700,
              fontSize: vertical ? 48 : square ? 38 : 48,
              lineHeight: 1.28,
              letterSpacing: "-0.025em",
              color: t.text,
              whiteSpace: "pre-line",
              maxWidth: vertical ? 860 : 1140,
            }}
          >
            {hasHighlight ? <HighlightedText text={scene.quote} variant="accent" delay={8} brand={brand} /> : scene.quote}
          </div>

          {scene.by ? (
            <div
              style={{
                marginTop: vertical ? 28 : 24,
                opacity: byIn,
                fontFamily: t.fonts.display,
                fontWeight: 700,
                fontSize: vertical ? 28 : 24,
                color: t.clayDark,
              }}
            >
              — {scene.by}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: horizonBottom, height: 2, background: t.line }} />
      <div style={{ position: "absolute", left: "50%", bottom: horizonBottom - 8, transform: "translateX(-50%)" }}>
        <Mo size={vertical ? 185 : 155} mode="idle" showGroundShadow={false} />
      </div>
    </Background>
  );
};
