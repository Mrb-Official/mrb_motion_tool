import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Mo } from "../components/Mo";
import { titleSize } from "../components/fit";
import { hexToRgba, resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, CtaScene as CtaData } from "../types";

export const CtaScene: React.FC<{ scene: CtaData; aspect: Aspect; brand?: BrandConfig }> = ({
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
    <Background brand={brand}>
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
    </Background>
  );
};
