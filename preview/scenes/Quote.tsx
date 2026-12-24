import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Mo } from "../../mrb-motion/src/components/Mo";
import { MotionAccents, ThemedBackground } from "../components/VideoElements";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, QuoteScene as QuoteSceneData } from "../types";

/** Bold Quote scene: giant quote mark + large quote + kinetic Mo (no small kicker clutter). */
export const QuoteScene: React.FC<{
  scene: QuoteSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const p = spring({ frame: frame - 4, fps, config: { damping: 200 }, durationInFrames: 24 });
  const mark = spring({ frame: frame - 10, fps, config: { damping: 16, stiffness: 120 } });

  return (
    <ThemedBackground brand={brand}>
      <MotionAccents aspect={aspect} brand={brand} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 140 : 80,
          opacity: p,
        }}
      >
        <div
          style={{
            fontFamily: t.fonts.display,
            fontSize: vertical ? 210 : square ? 180 : 240,
            lineHeight: 0.55,
            color: t.clay,
            opacity: 0.28 * mark,
            transform: `scale(${mark})`,
            transformOrigin: "left center",
          }}
        >
          &ldquo;
        </div>
        <div
          style={{
            marginTop: vertical ? 36 : 28,
            fontSize: vertical ? 70 : square ? 58 : 82,
            lineHeight: 1.14,
            fontWeight: 700,
            letterSpacing: "-0.025em",
            color: t.text,
            maxWidth: vertical ? 920 : square ? 880 : 1360,
            transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
          }}
        >
          {scene.quote}
        </div>
        {scene.by ? (
          <div style={{ marginTop: 44, display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ width: 88 * mark, height: 6, borderRadius: 3, background: t.clay }} />
            <div
              style={{
                fontFamily: t.fonts.display,
                fontSize: vertical ? 34 : square ? 28 : 32,
                fontWeight: 700,
                color: t.muted,
              }}
            >
              {scene.by}
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          right: pad,
          bottom: vertical ? 110 : square ? 80 : 100,
          opacity: 0.95,
        }}
      >
        <Mo size={vertical ? 210 : square ? 170 : 240} />
      </div>
    </ThemedBackground>
  );
};
