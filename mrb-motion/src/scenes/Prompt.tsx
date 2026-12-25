import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Background } from "../components/Background";
import { SearchBarAnim } from "../components/SearchBarAnim";
import { SplitWipe } from "../components/SplitWipe";
import { SceneHeader } from "../components/VideoElements";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, PromptScene as PromptData } from "../types";

/** Data-driven Search/AI Prompt typing bar + optional Before/After SplitWipe transformation. */
export const PromptScene: React.FC<{
  scene: PromptData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const { width, pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const boxW = width - pad * 2;
  const hasSplit = Boolean(scene.before || scene.after);

  return (
    <Background brand={brand}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${pad}px`, paddingBottom: vertical ? 60 : 40, gap: 28 }}>
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} marginBottom={8} />

        <SearchBarAnim
          query={scene.query}
          buttonLabel={scene.buttonLabel || "Create"}
          typeStart={8}
          typeFrames={28}
          submitFrame={40}
          compact={vertical || square}
          brand={brand}
        />

        {hasSplit ? (
          <SplitWipe
            width={boxW}
            height={vertical ? 420 : square ? 310 : 340}
            delay={22}
            durationInFrames={40}
            brand={brand}
            before={
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  background: "#F4F2EA",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  padding: vertical ? "0 34px" : "0 54px",
                  gap: 12,
                }}
              >
                <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: vertical ? 36 : 44, color: t.muted }}>
                  {scene.before?.title || "BEFORE"}
                </div>
                {scene.before?.subtitle ? (
                  <div style={{ fontFamily: t.fonts.display, fontWeight: 600, fontSize: vertical ? 24 : 30, color: t.muted }}>
                    {scene.before.subtitle}
                  </div>
                ) : null}
              </div>
            }
            after={
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  background: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: vertical ? "0 34px" : "0 54px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: vertical ? 38 : 48, color: t.clayDark }}>
                    {scene.after?.title || "AFTER"}
                  </div>
                  {scene.after?.subtitle ? (
                    <div style={{ fontFamily: t.fonts.display, fontSize: vertical ? 24 : 32, fontWeight: 700, color: t.text }}>
                      {scene.after.subtitle}
                    </div>
                  ) : null}
                </div>
                {!vertical ? <Img src={staticFile("assets/stickers/mo-rocket.svg")} style={{ width: 150, height: 150 }} /> : null}
              </div>
            }
          />
        ) : null}
      </AbsoluteFill>
    </Background>
  );
};
