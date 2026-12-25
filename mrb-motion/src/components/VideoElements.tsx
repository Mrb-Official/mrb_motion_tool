import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { hexToRgba, resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, LowerThirdConfig } from "../types";
import { HighlightedText } from "./TextHighlighter";

export { Background as ThemedBackground } from "./Background";

/** Big-title-first animated scene header with inline {{highlight}} support and crisp snap timing. */
export const SceneHeader: React.FC<{
  title: string;
  aspect: Aspect;
  brand?: BrandConfig;
  marginBottom?: number;
}> = ({ title, aspect, brand, marginBottom }) => {
  const frame = useCurrentFrame();
  const { vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const head = snapOut(frame / 10);
  const bar = snapOut((frame - 4) / 10);
  const hasHighlight = /\{\{[^}]+\}\}/.test(title);

  return (
    <div style={{ marginBottom: marginBottom ?? (vertical ? 40 : square ? 32 : 38) }}>
      <div
        style={{
          fontFamily: t.fonts.display,
          fontWeight: 700,
          fontSize: vertical ? 72 : square ? 54 : 66,
          lineHeight: 1.12,
          letterSpacing: "-0.025em",
          color: t.text,
          whiteSpace: "pre-line",
          opacity: head,
          transform: `translateY(${interpolate(head, [0, 1], [18, 0])}px)`,
        }}
      >
        {hasHighlight ? <HighlightedText text={title} variant="accent" delay={6} brand={brand} /> : title}
      </div>
      <div
        style={{
          marginTop: vertical ? 18 : 16,
          width: (vertical ? 120 : 140) * bar,
          height: 4,
          borderRadius: 2,
          background: t.clay,
        }}
      />
    </div>
  );
};

/** Minimal brand watermark overlay (no progress line, no page numbers, no small badges). */
export const BrandWatermark: React.FC<{
  aspect: Aspect;
  brand?: BrandConfig;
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

export const CommandPill: React.FC<{ command: string; aspect: Aspect; brand?: BrandConfig }> = ({
  command,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const enter = snapOut((frame - 6) / 10);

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
        border: `2.5px solid ${t.charcoal}`,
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

export const LowerThird: React.FC<{
  data: LowerThirdConfig;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ data, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { pad, vertical } = sizes(aspect);
  const t = resolveTheme(brand);
  const enter = snapOut((frame - 8) / 10);

  return (
    <div
      style={{
        position: "absolute",
        left: pad,
        bottom: vertical ? 110 : 64,
        display: "flex",
        alignItems: "center",
        gap: 16,
        background: "#FFFFFF",
        border: `2.5px solid ${t.line}`,
        borderRadius: 16,
        padding: "14px 22px",
        opacity: enter,
        transform: `translateX(${interpolate(enter, [0, 1], [-22, 0])}px)`,
        pointerEvents: "none",
      }}
    >
      <div style={{ width: 5, height: 30, borderRadius: 3, background: t.clay }} />
      <div style={{ fontFamily: t.fonts.display, fontWeight: 700, fontSize: vertical ? 28 : 24, color: t.text }}>
        {data.title}
      </div>
    </div>
  );
};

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
