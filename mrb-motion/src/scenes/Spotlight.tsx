import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Background } from "../components/Background";
import { BrowserWindow } from "../components/BrowserWindow";
import { CursorAction } from "../components/CursorAction";
import { SceneHeader } from "../components/VideoElements";
import { ZoomSpotlight } from "../components/ZoomSpotlight";
import { sizes } from "../theme";
import type { Aspect, BrandConfig, SpotlightScene as SpotlightData } from "../types";
import { BrowserMockContent } from "./Browser";

/** Data-driven Browser/UI Spotlight scene: animated cursor click + zoom focus onto CTA/feature. */
export const SpotlightScene: React.FC<{
  scene: SpotlightData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const { pad, vertical, square } = sizes(aspect);
  const winW = vertical ? 880 : square ? 780 : 1040;
  const viewport = scene.viewport || "desktop";
  const showCursor = scene.cursor !== false;
  const showZoom = scene.zoom !== false;

  const browser = (
    <div style={{ position: "relative" }}>
      <BrowserWindow
        viewport={viewport}
        displayWidth={winW}
        url={scene.url || "https://mrb.motion"}
        liveUrl={scene.liveUrl}
        motion={scene.motion || "whip-up"}
        durationInFrames={scene.durationInFrames}
        brand={brand}
      >
        {scene.screenshot ? (
          <Img
            src={staticFile(scene.screenshot)}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
          />
        ) : (
          <BrowserMockContent
            title={scene.browserTitle || scene.title}
            bullets={scene.browserBullets}
            cta={scene.browserCta || "Generate Video"}
            highlight={scene.highlight}
            brand={brand}
          />
        )}
      </BrowserWindow>

      {showCursor ? (
        <CursorAction
          fromX={winW * 0.24}
          fromY={340}
          toX={winW * 0.85}
          toY={112}
          moveStart={10}
          moveFrames={16}
          clickFrame={28}
          size={46}
          brand={brand}
        />
      ) : null}
    </div>
  );

  return (
    <Background brand={brand}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${pad}px`, paddingBottom: vertical ? 60 : 40 }}>
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} marginBottom={vertical ? 30 : 24} />
        <div style={{ display: "flex", justifyContent: "center" }}>
          {showZoom ? (
            <ZoomSpotlight
              scale={scene.zoomScale || 1.35}
              focusX={vertical ? -90 : -140}
              focusY={vertical ? -36 : -28}
              zoomInStart={32}
              zoomOutStart={Math.max(48, scene.durationInFrames - 26)}
              brand={brand}
            >
              {browser}
            </ZoomSpotlight>
          ) : (
            browser
          )}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
