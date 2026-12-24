import React from "react";
import { AbsoluteFill } from "remotion";
import { Background } from "../components/Background";
import { KineticText } from "../components/KineticText";
import { SnapBox } from "../components/SnapBox";
import { HighlightedText } from "../components/TextHighlighter";
import { titleSize } from "../components/fit";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, KineticScene as KineticSceneData } from "../types";

export const KineticScene: React.FC<{
  scene: KineticSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const plainTitle = scene.title.replace(/\{\{|\}\}/g, "");
  const fontSize = titleSize(plainTitle, vertical) * (vertical ? 1.06 : square ? 0.92 : 1.08);
  const hasInlineHighlight = /\{\{[^}]+\}\}/.test(scene.title);

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 90 : 60,
        }}
      >
        {hasInlineHighlight ? (
          <SnapBox preset={scene.motion || "whip-up"} durationInFrames={scene.durationInFrames}>
            <div
              style={{
                fontFamily: t.fonts.display,
                fontWeight: 800,
                fontSize,
                lineHeight: 1.08,
                letterSpacing: "-0.03em",
                color: t.text,
                maxWidth: vertical ? 940 : 1380,
              }}
            >
              <HighlightedText text={scene.title} variant={scene.highlight || "marker"} delay={10} brand={brand} />
            </div>
          </SnapBox>
        ) : (
          <KineticText
            text={scene.title}
            preset={scene.textMotion || "mask-reveal"}
            durationInFrames={scene.durationInFrames}
            fontSize={fontSize}
            brand={brand}
            style={{ maxWidth: vertical ? 940 : 1380 }}
          />
        )}

        {scene.subtitle ? (
          <div style={{ marginTop: 30 }}>
            <KineticText
              text={scene.subtitle}
              preset="snap-up"
              delay={10}
              durationInFrames={scene.durationInFrames}
              fontSize={vertical ? 42 : square ? 32 : 38}
              color={t.muted}
            />
          </div>
        ) : null}
      </AbsoluteFill>
    </Background>
  );
};
