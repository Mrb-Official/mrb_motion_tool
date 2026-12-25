import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Mo } from "../components/Mo";
import { HighlightedText } from "../components/TextHighlighter";
import { snapOut } from "../motion";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, BulletsScene as BulletsData } from "../types";

export const BulletsScene: React.FC<{ scene: BulletsData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const n = scene.bullets.length;
  const span = Math.max(fps * 0.8, Math.floor(scene.durationInFrames * 0.56));
  const step = span / Math.max(1, n);
  const isCard = scene.variant === "card";
  const itemSize = vertical ? 44 : square ? 36 : n > 4 ? 40 : 44;
  const horizonBottom = vertical ? 310 : 120;
  const hasHighlight = /\{\{[^}]+\}\}/.test(scene.title);

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 240 : square ? 90 : 110,
        }}
      >
        <div
          style={{
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: vertical ? 60 : square ? 50 : 62,
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
            color: t.text,
            textAlign: isCard ? "left" : "center",
            marginBottom: vertical ? 54 : 40,
            opacity: snapOut(frame / 10),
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
            flexDirection: "column",
            gap: vertical ? 30 : 24,
            alignSelf: isCard ? "stretch" : "center",
            width: isCard ? "100%" : vertical ? "88%" : "68%",
          }}
        >
          {scene.bullets.map((b, i) => {
            const delay = 10 + i * step;
            const p = snapOut((frame - delay) / 10);
            const checked = frame >= delay + 3;

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: isCard ? 24 : 28,
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px)`,
                  background: isCard ? "#FFFFFF" : "transparent",
                  border: isCard ? `2.5px solid ${t.line}` : undefined,
                  borderRadius: isCard ? 20 : 0,
                  padding: isCard ? (vertical ? "24px 30px" : "20px 28px") : "4px 0",
                }}
              >
                {isCard ? (
                  <div
                    style={{
                      flex: "0 0 auto",
                      width: 20,
                      height: 20,
                      background: i % 2 === 0 ? t.clay : t.clayDark,
                      transform: `rotate(${45 + interpolate(p, [0, 1], [-45, 0])}deg)`,
                      borderRadius: 4,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      flex: "0 0 auto",
                      width: vertical ? 48 : 44,
                      height: vertical ? 48 : 44,
                      borderRadius: 12,
                      background: checked ? t.clay : "#F2CFC2",
                      color: "#FFFFFF",
                      fontFamily: t.fonts.display,
                      fontWeight: 800,
                      fontSize: vertical ? 28 : 26,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transform: `scale(${0.85 + 0.15 * p})`,
                    }}
                  >
                    {checked ? "✓" : ""}
                  </div>
                )}

                <div
                  style={{
                    fontFamily: t.fonts.display,
                    fontSize: itemSize,
                    lineHeight: 1.25,
                    fontWeight: 700,
                    color: t.text,
                  }}
                >
                  {b}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {!isCard ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: horizonBottom, height: 2, background: t.line }} />
          <div style={{ position: "absolute", left: "50%", bottom: horizonBottom - 8, transform: "translateX(-50%)" }}>
            <Mo size={vertical ? 185 : 155} mode="hop" showGroundShadow={false} />
          </div>
        </>
      ) : null}
    </Background>
  );
};
