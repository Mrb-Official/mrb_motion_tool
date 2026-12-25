import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Background } from "../components/Background";
import { BrowserWindow } from "../components/BrowserWindow";
import { Mo } from "../components/Mo";
import { SnapBox } from "../components/SnapBox";
import { HighlightedText } from "../components/TextHighlighter";
import { SceneHeader } from "../components/VideoElements";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, BrowserScene as BrowserSceneData, HighlightStyle } from "../types";

export const BrowserMockContent: React.FC<{
  title: string;
  bullets?: string[];
  cta?: string;
  highlight?: HighlightStyle;
  compact?: boolean;
  brand?: BrandConfig;
}> = ({ title, bullets: customBullets, cta, highlight, compact, brand }) => {
  const t = resolveTheme(brand);
  const bullets = customBullets?.length ? customBullets : ["1440×900 native", "Fast stop motion", "Clean white UI"];

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#FFFFFF",
        padding: compact ? "36px 26px" : "66px 84px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        fontFamily: t.fonts.body,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: compact ? 22 : 28, color: t.text }}>
          {brand?.name || "MRB Motion"}
        </span>
        <div
          style={{
            background: t.clay,
            color: "#FFFFFF",
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: compact ? 16 : 20,
            padding: compact ? "10px 16px" : "14px 26px",
            borderRadius: 12,
          }}
        >
          {cta || "Try Now"}
        </div>
      </div>

      <div style={{ maxWidth: compact ? "100%" : 980 }}>
        <div
          style={{
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: compact ? 42 : 76,
            lineHeight: 1.06,
            letterSpacing: "-0.03em",
            color: t.text,
          }}
        >
          <HighlightedText text={title} variant={highlight || "marker"} delay={12} brand={brand} />
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: compact ? "1fr" : `repeat(${Math.min(3, bullets.length)}, 1fr)`,
          gap: compact ? 14 : 24,
        }}
      >
        {bullets.slice(0, 3).map((item, idx) => (
          <div
            key={idx}
            style={{
              background: "#F7F6F1",
              borderRadius: 18,
              padding: compact ? "16px 20px" : "26px 28px",
              fontFamily: t.fonts.display,
              fontWeight: 700,
              fontSize: compact ? 20 : 26,
              color: t.text,
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
};

const TrioFormatsView: React.FC<{ scene: BrowserSceneData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const horizonBottom = vertical ? 440 : 140;
  const hasHighlight = /\{\{[^}]+\}\}/.test(scene.title);

  const cards = [
    { ratio: "16:9", name: "YouTube", w: vertical ? 280 : 340, h: vertical ? 175 : 210, hi: false },
    { ratio: "9:16", name: "Reels", w: vertical ? 240 : 230, h: vertical ? 390 : 340, hi: true },
    { ratio: "1:1", name: "LinkedIn", w: vertical ? 230 : 250, h: vertical ? 230 : 250, hi: false },
  ];

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 310 : 120,
          gap: vertical ? 54 : 44,
        }}
      >
        <div
          style={{
            fontFamily: t.fonts.display,
            fontWeight: 700,
            fontSize: vertical ? 64 : square ? 52 : 64,
            lineHeight: 1.2,
            letterSpacing: "-0.025em",
            color: t.text,
            textAlign: "center",
            whiteSpace: "pre-line",
          }}
        >
          {hasHighlight ? (
            <HighlightedText text={scene.title} variant={scene.highlight || "accent"} delay={8} brand={brand} />
          ) : (
            scene.title
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: vertical ? 24 : 38,
            flexWrap: "nowrap",
          }}
        >
          {cards.map((c, idx) => (
            <SnapBox
              key={c.ratio}
              preset="punch-scale"
              delay={8 + idx * 8}
              durationInFrames={scene.durationInFrames}
              style={{
                width: c.w,
                height: c.h,
                background: c.hi ? t.clay : "#FFFFFF",
                border: `2.5px solid ${c.hi ? t.clayDark : t.line}`,
                borderRadius: 24,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                padding: 16,
              }}
            >
              <div
                style={{
                  fontFamily: t.fonts.display,
                  fontWeight: 800,
                  fontSize: vertical ? 44 : 42,
                  color: c.hi ? "#FFFFFF" : t.clayDark,
                }}
              >
                {c.ratio}
              </div>
              <div
                style={{
                  fontFamily: t.fonts.display,
                  fontWeight: 700,
                  fontSize: vertical ? 26 : 24,
                  color: c.hi ? "#FFFFFF" : t.text,
                }}
              >
                {c.name}
              </div>
            </SnapBox>
          ))}
        </div>
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: horizonBottom, height: 2, background: t.line }} />
      <div style={{ position: "absolute", left: "50%", bottom: horizonBottom - 8, transform: "translateX(-50%)" }}>
        <Mo size={vertical ? 235 : 165} mode="hop" showGroundShadow={false} />
      </div>
    </Background>
  );
};

export const BrowserScene: React.FC<{
  scene: BrowserSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  if (scene.mode === "trio") {
    return <TrioFormatsView scene={scene} aspect={aspect} brand={brand} />;
  }

  const { pad, vertical, square } = sizes(aspect);
  const compareMode = scene.mode === "compare-viewports";
  const viewport = scene.viewport || (vertical ? "mobile" : "desktop");

  const innerContent = scene.screenshot ? (
    <Img
      src={staticFile(scene.screenshot)}
      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
    />
  ) : (
    <BrowserMockContent
      title={scene.browserTitle || scene.title}
      bullets={scene.browserBullets}
      cta={scene.browserCta}
      highlight={scene.highlight}
      compact={viewport === "mobile" || vertical}
      brand={brand}
    />
  );

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 60 : 40,
        }}
      >
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} marginBottom={vertical ? 34 : 28} />

        {compareMode ? (
          <div
            style={{
              display: "flex",
              flexDirection: vertical ? "column" : "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: vertical ? 34 : 42,
            }}
          >
            <BrowserWindow
              viewport="laptop"
              displayWidth={vertical ? 920 : square ? 540 : 1080}
              url={scene.url || "https://mrb.motion"}
              liveUrl={scene.liveUrl}
              chrome={scene.chrome || "minimal"}
              motion={scene.motion || "whip-right"}
              durationInFrames={scene.durationInFrames}
              brand={brand}
            >
              {innerContent}
            </BrowserWindow>

            <BrowserWindow
              viewport="mobile"
              displayWidth={vertical ? 320 : square ? 230 : 320}
              url={scene.url || "https://mrb.motion"}
              liveUrl={scene.liveUrl}
              chrome="minimal"
              motion="whip-left"
              delay={6}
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
                  cta={scene.browserCta}
                  highlight={scene.highlight}
                  compact
                  brand={brand}
                />
              )}
            </BrowserWindow>
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <BrowserWindow
              viewport={viewport}
              displayWidth={vertical ? (viewport === "mobile" ? 420 : 920) : square ? 820 : viewport === "mobile" ? 420 : 1120}
              url={scene.url || "https://mrb.motion"}
              liveUrl={scene.liveUrl}
              chrome={scene.chrome || "minimal"}
              motion={scene.motion || "whip-up"}
              durationInFrames={scene.durationInFrames}
              brand={brand}
            >
              {innerContent}
            </BrowserWindow>
          </div>
        )}
      </AbsoluteFill>
    </Background>
  );
};
