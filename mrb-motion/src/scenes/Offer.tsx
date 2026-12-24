import React from "react";
import { AbsoluteFill } from "remotion";
import { Background } from "../components/Background";
import { FlipCounter } from "../components/FlipCounter";
import { RatingBadge } from "../components/RatingBadge";
import { StampSeal } from "../components/StampSeal";
import { SceneHeader } from "../components/VideoElements";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, OfferScene as OfferData } from "../types";

/** Data-driven FlipCounter + Slam Stamp Seals + Rating Trust Badge scene. */
export const OfferScene: React.FC<{
  scene: OfferData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const stepDur = Math.max(12, Math.floor((scene.durationInFrames - 20) / Math.max(1, scene.steps.length)));

  return (
    <Background brand={brand}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${pad}px`, paddingBottom: vertical ? 60 : 40 }}>
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />

        <div
          style={{
            display: "flex",
            flexDirection: vertical ? "column" : "row",
            alignItems: vertical ? "flex-start" : "center",
            justifyContent: "space-between",
            gap: vertical ? 36 : 44,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 28 }}>
            <FlipCounter
              steps={scene.steps}
              stepDuration={Math.min(26, stepDur)}
              fontSize={vertical ? 82 : square ? 72 : 96}
              brand={brand}
            />
            {scene.stamps?.length ? (
              <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
                {scene.stamps.slice(0, 2).map((label, idx) => (
                  <StampSeal
                    key={idx}
                    label={label}
                    delay={24 + idx * 10}
                    rotate={idx % 2 === 0 ? -5 : 4}
                    color={idx % 2 === 0 ? t.clayDark : t.charcoal}
                    fontSize={vertical ? 28 : 32}
                    brand={brand}
                  />
                ))}
              </div>
            ) : null}
          </div>

          {scene.rating ? (
            <RatingBadge
              score={scene.rating.score}
              label={scene.rating.label}
              stars={scene.rating.stars}
              compact={vertical || square}
              delay={14}
              brand={brand}
            />
          ) : null}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
