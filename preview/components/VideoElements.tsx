import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Word } from "../../mrb-motion/src/types";
import { hexToRgba, resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, LowerThirdConfig } from "../types";

/** Pure spotless #FFFFFF background — zero gradients, blobs, or shadows. */
export const ThemedBackground: React.FC<{ brand?: BrandConfig; children?: React.ReactNode }> = ({
  brand,
  children,
}) => {
  const t = resolveTheme(brand);
  return (
    <AbsoluteFill style={{ backgroundColor: t.bg, fontFamily: t.fonts.body, color: t.text }}>
      {children}
    </AbsoluteFill>
  );
};

/** Big-title-first animated scene header (no small unreadable kicker/subtitle clutter). */
export const SceneHeader: React.FC<{
  title: string;
  kicker?: string;
  subtitle?: string;
  aspect: Aspect;
  brand?: BrandConfig;
  marginBottom?: number;
}> = ({ title, aspect, brand, marginBottom }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const head = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 20 });
  const bar = spring({ frame: frame - 6, fps, config: { damping: 18, stiffness: 120 } });

  return (
    <div style={{ marginBottom: marginBottom ?? (vertical ? 42 : square ? 34 : 40) }}>
      <div
        style={{
          fontFamily: t.fonts.display,
          fontWeight: 800,
          fontSize: vertical ? 78 : square ? 58 : 72,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
          color: t.text,
          opacity: head,
          transform: `translateY(${interpolate(head, [0, 1], [26, 0])}px)`,
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: vertical ? 20 : 18,
          width: (vertical ? 140 : 160) * bar,
          height: 8,
          borderRadius: 4,
          background: t.clay,
        }}
      />
    </div>
  );
};

/** Minimal brand watermark overlay (no progress line, no page numbers, no small badges). */
export const V2Overlay: React.FC<{
  aspect: Aspect;
  index?: number;
  totalScenes?: number;
  startFrame?: number;
  totalFrames?: number;
  label?: string;
  brand?: BrandConfig;
  badge?: string;
}> = ({ aspect, brand }) => {
  const frame = useCurrentFrame();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const spin = interpolate(frame, [0, 180], [0, 180], { extrapolateRight: "clamp" });

  if (brand?.watermark === false) return null;

  const topY = vertical ? 56 : square ? 40 : 48;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: pad,
          top: topY,
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        {brand?.logo ? (
          <Img
            src={staticFile(brand.logo)}
            style={{ width: vertical ? 36 : 30, height: vertical ? 36 : 30, borderRadius: 7 }}
          />
        ) : (
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 4,
              background: t.clay,
              transform: `rotate(${45 + spin}deg)`,
            }}
          />
        )}
        <div
          style={{
            fontFamily: t.fonts.display,
            fontWeight: 800,
            fontSize: vertical ? 26 : square ? 22 : 24,
            letterSpacing: "0.16em",
            color: t.charcoal,
          }}
        >
          {(brand?.shortName || brand?.name || "MRB / MOTION").toUpperCase()}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Clean crisp background (no fuzzy tinted background blobs that look like gradients). */
export const MotionAccents: React.FC<{ aspect: Aspect; brand?: BrandConfig }> = () => null;

/** Optional command pill (kept exported for compatibility, large readable text). */
export const CommandPill: React.FC<{ command: string; aspect: Aspect; brand?: BrandConfig }> = ({
  command,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const enter = spring({ frame: frame - 8, fps, config: { damping: 200 }, durationInFrames: 20 });

  return (
    <div
      style={{
        position: "absolute",
        right: pad,
        bottom: vertical ? 64 : square ? 36 : 36,
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: t.charcoal,
        color: "#FFFFFF",
        fontFamily: t.fonts.display,
        fontWeight: 700,
        fontSize: vertical ? 26 : square ? 20 : 22,
        padding: "12px 20px",
        borderRadius: 14,
        opacity: enter,
        transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px)`,
        pointerEvents: "none",
      }}
    >
      <span style={{ color: t.clay }}>&gt;</span>
      <span>{command}</span>
    </div>
  );
};

/** Optional lower third (kept exported for compatibility, large readable text only). */
export const LowerThird: React.FC<{
  data: LowerThirdConfig;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ data, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical } = sizes(aspect);
  const t = resolveTheme(brand);
  const enter = spring({ frame: frame - 10, fps, config: { damping: 200 }, durationInFrames: 22 });

  return (
    <div
      style={{
        position: "absolute",
        left: pad,
        bottom: vertical ? 110 : 64,
        display: "flex",
        alignItems: "center",
        gap: 16,
        background: "#F7F6F1",
        borderRadius: 16,
        padding: "16px 24px",
        opacity: enter,
        transform: `translateX(${interpolate(enter, [0, 1], [-24, 0])}px)`,
        pointerEvents: "none",
      }}
    >
      <div style={{ width: 7, height: 34, borderRadius: 4, background: t.clayDark }} />
      <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: vertical ? 28 : 24, color: t.text }}>
        {data.title}
      </div>
    </div>
  );
};

/** Opt-in safe-zone guide overlay (only rendered when showSafeZones=true). */
export const SafeZoneGuide: React.FC<{ aspect: Aspect; brand?: BrandConfig }> = ({ aspect, brand }) => {
  const { pad, safeTop, safeBottom } = sizes(aspect);
  const t = resolveTheme(brand);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: pad,
          right: pad,
          top: safeTop,
          bottom: safeBottom,
          border: `2px dashed ${hexToRgba(t.violet, 0.5)}`,
          borderRadius: 12,
        }}
      />
    </AbsoluteFill>
  );
};

/** Clean word-timed captions with large readable text and no outer border clutter. */
export const CaptionsV2: React.FC<{ words: Word[]; aspect: Aspect; brand?: BrandConfig }> = ({
  words,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = resolveTheme(brand);
  if (!words || words.length === 0) return null;

  const sec = frame / fps;
  const { vertical, square } = sizes(aspect);
  const chunkSize = vertical ? 3 : square ? 4 : 5;
  const fontSize = vertical ? 62 : square ? 44 : 50;

  if (sec < words[0].start - 0.15) return null;

  let active = 0;
  for (let i = 0; i < words.length; i++) {
    if (words[i].start <= sec) active = i;
  }
  const chunkStart = Math.floor(active / chunkSize) * chunkSize;
  const chunk = words.slice(chunkStart, chunkStart + chunkSize);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: vertical ? 72 : square ? 48 : 52,
        display: "flex",
        justifyContent: "center",
        padding: "0 48px",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: vertical ? 12 : 10,
          background: "#FFFFFF",
          borderRadius: 22,
          padding: vertical ? "16px 26px" : "12px 24px",
          boxShadow: "0 16px 36px -16px rgba(31,30,29,.2)",
          fontFamily: t.fonts.body,
          fontWeight: 700,
          fontSize,
          lineHeight: 1.25,
        }}
      >
        {chunk.map((w, i) => {
          const isActive = chunkStart + i === active;
          return (
            <span
              key={chunkStart + i}
              style={{
                padding: "2px 14px",
                borderRadius: 12,
                color: isActive ? "#fff" : t.text,
                background: isActive ? t.clayDark : "transparent",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
