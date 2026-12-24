import React from "react";
import { AbsoluteFill } from "remotion";
import { Background } from "../components/Background";
import { CalloutPointer } from "../components/CalloutPointers";
import { RoadmapTrack } from "../components/RoadmapTrack";
import { SnapBox } from "../components/SnapBox";
import { SceneHeader } from "../components/VideoElements";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, RoadmapScene as RoadmapData } from "../types";

/** Data-driven Milestone Roadmap Track + Optional SVG Callout Pointer scene. */
export const RoadmapScene: React.FC<{
  scene: RoadmapData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const { pad, vertical } = sizes(aspect);
  const t = resolveTheme(brand);

  return (
    <Background brand={brand}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${pad}px`, paddingBottom: vertical ? 60 : 40 }}>
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} marginBottom={vertical ? 44 : 64} />

        <div style={{ position: "relative" }}>
          <RoadmapTrack milestones={scene.milestones} vertical={vertical} brand={brand} />

          {!vertical && (scene.callout || scene.calloutLabel) ? (
            <div style={{ position: "absolute", right: 28, top: -88, display: "flex", alignItems: "center", gap: 12 }}>
              <CalloutPointer variant={scene.callout || "curved-arrow"} width={140} height={95} delay={26} brand={brand} />
              {scene.calloutLabel ? (
                <SnapBox preset="punch-scale" delay={32}>
                  <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: 32, color: t.clayDark }}>
                    {scene.calloutLabel}
                  </div>
                </SnapBox>
              ) : null}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
