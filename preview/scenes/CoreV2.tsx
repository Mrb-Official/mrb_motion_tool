import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Mo } from "../../mrb-motion/src/components/Mo";
import { titleSize } from "../../mrb-motion/src/components/fit";
import type { BulletsScene as BulletsData, CtaScene as CtaData, TitleScene as TitleData } from "../../mrb-motion/src/types";
import { MotionAccents, SceneHeader, ThemedBackground } from "../components/VideoElements";
import { hexToRgba, resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig } from "../types";

/** Plain-white motion-first Title scene: huge headline + kinetic Mo & geometric shapes (zero small clutter). */
export const TitleSceneV2: React.FC<{ scene: TitleData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const enter = (delay: number) =>
    spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 120 } });
  const rise = (delay: number) => interpolate(enter(delay), [0, 1], [44, 0]);
  const line = interpolate(enter(8), [0, 1], [0, 1]);
  const out = interpolate(frame, [scene.durationInFrames - 8, scene.durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });
  const pulse = 1 + Math.sin(frame / 14) * 0.04;

  return (
    <ThemedBackground brand={brand}>
      <MotionAccents aspect={aspect} brand={brand} />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          opacity: out,
          paddingBottom: vertical ? 150 : square ? 70 : 80,
        }}
      >
        {/* Big bold title only */}
        <div
          style={{
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: titleSize(scene.title, vertical) * (vertical ? 1.08 : square ? 0.92 : 1.08),
            lineHeight: 1.03,
            letterSpacing: "-0.035em",
            color: t.text,
            maxWidth: vertical ? 920 : 1220,
            opacity: enter(2),
            transform: `translateY(${rise(2)}px)`,
          }}
        >
          {scene.title}
        </div>

        {/* Kinetic animated accent bar + geometric triad */}
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 42 }}>
          <div
            style={{
              height: 12,
              width: (vertical ? 240 : 280) * line,
              background: t.clay,
              borderRadius: 6,
            }}
          />
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 4,
              background: t.amber,
              transform: `scale(${enter(12)}) rotate(45deg)`,
            }}
          />
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: t.violet,
              transform: `scale(${enter(15)})`,
            }}
          />
        </div>
      </AbsoluteFill>

      {/* Large kinetic Mo mascot with concentric motion rings */}
      <div
        style={{
          position: "absolute",
          right: vertical ? pad : pad + 20,
          bottom: vertical ? 140 : square ? 90 : 120,
          opacity: out * enter(10),
          transform: `scale(${enter(10)})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -28,
            borderRadius: "50%",
            border: `4px dashed ${hexToRgba(t.clay, 0.32)}`,
            transform: `scale(${pulse}) rotate(${frame}deg)`,
          }}
        />
        <Mo size={vertical ? 240 : square ? 200 : 280} />
      </div>
    </ThemedBackground>
  );
};

/** Plain-white borderless Bullets scene: big title + large clean points with kinetic diamonds. */
export const BulletsSceneV2: React.FC<{ scene: BulletsData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const n = scene.bullets.length;
  const span = Math.max(fps, Math.floor(scene.durationInFrames * 0.72));
  const step = span / Math.max(1, n);
  const out = interpolate(frame, [scene.durationInFrames - 8, scene.durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });

  const itemSize = vertical ? 54 : square ? 40 : n > 4 ? 44 : 50;

  return (
    <ThemedBackground brand={brand}>
      <MotionAccents aspect={aspect} brand={brand} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          opacity: out,
          paddingBottom: vertical ? 90 : square ? 60 : 70,
        }}
      >
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />
        <div style={{ display: "flex", flexDirection: "column", gap: vertical ? 28 : 24 }}>
          {scene.bullets.map((b, i) => {
            const p = spring({
              frame: frame - (10 + i * step),
              fps,
              config: { damping: 18, stiffness: 120 },
            });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-46, 0])}px)`,
                  background: "#F7F6F1",
                  borderRadius: 24,
                  padding: vertical ? "30px 34px" : "24px 34px",
                }}
              >
                <div
                  style={{
                    flex: "0 0 auto",
                    width: 24,
                    height: 24,
                    background: i % 2 === 0 ? t.clay : t.clayDark,
                    transform: `rotate(${45 + interpolate(p, [0, 1], [-45, 0])}deg)`,
                    borderRadius: 5,
                  }}
                />
                <div style={{ fontSize: itemSize, lineHeight: 1.25, fontWeight: 700, color: t.text }}>{b}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </ThemedBackground>
  );
};

/** Plain-white motion-first CTA scene: bold title + chunky tactile button + animated Mo. */
export const CtaSceneV2: React.FC<{ scene: CtaData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const enter = (d: number) =>
    spring({ frame: frame - d, fps, config: { damping: 18, stiffness: 120 } });
  const pop = spring({ frame: frame - 14, fps, config: { damping: 12, stiffness: 130 } });
  const fade = interpolate(frame, [scene.durationInFrames - 8, scene.durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });
  const ringScale = 1 + Math.sin(frame / 12) * 0.06;

  return (
    <ThemedBackground brand={brand}>
      <MotionAccents aspect={aspect} brand={brand} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "flex-start",
          padding: `0 ${pad}px`,
          opacity: fade,
          paddingBottom: vertical ? 220 : square ? 90 : 100,
        }}
      >
        <div
          style={{
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: titleSize(scene.title, vertical) * (vertical ? 1.05 : square ? 0.86 : 1.02),
            lineHeight: 1.04,
            letterSpacing: "-0.035em",
            color: t.text,
            opacity: enter(0),
            transform: `translateY(${interpolate(enter(0), [0, 1], [40, 0])}px)`,
            maxWidth: vertical ? 920 : 1240,
          }}
        >
          {scene.title}
        </div>
        {scene.button ? (
          <div
            style={{
              marginTop: 52,
              background: t.clay,
              color: "#fff",
              fontFamily: t.fonts.display,
              fontWeight: 800,
              fontSize: vertical ? 48 : square ? 40 : 46,
              padding: "26px 52px",
              borderRadius: 22,
              borderBottom: `8px solid ${t.clayDark}`,
              transform: `scale(${pop})`,
              transformOrigin: "left center",
            }}
          >
            {scene.button}
          </div>
        ) : null}
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          right: pad,
          bottom: vertical ? 140 : square ? 80 : 120,
          opacity: fade * enter(10),
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -24,
            borderRadius: "50%",
            border: `4px solid ${hexToRgba(t.clay, 0.22)}`,
            transform: `scale(${ringScale})`,
          }}
        />
        <Mo size={vertical ? 280 : square ? 220 : 320} />
      </div>
    </ThemedBackground>
  );
};
