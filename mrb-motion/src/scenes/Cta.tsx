import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CtaScene as C } from "../types";
import { Background } from "../components/Background";
import { Mo } from "../components/Mo";
import { sizes, theme } from "../theme";
import { titleSize } from "../components/fit";

export const CtaScene: React.FC<{ scene: C; aspect: "16:9" | "9:16" }> = ({ scene, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical } = sizes(aspect);

  const enter = (d: number) =>
    spring({ frame: frame - d, fps, config: { damping: 200 }, durationInFrames: 24 });
  const pop = spring({ frame: frame - 18, fps, config: { damping: 12, stiffness: 120 } });
  const fade = interpolate(frame, [scene.durationInFrames - 8, scene.durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });

  return (
    <Background>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "flex-start",
          padding: `0 ${pad}px`,
          opacity: fade,
          paddingBottom: vertical ? 420 : 170,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 800,
            fontSize: titleSize(scene.title, vertical) * 0.9,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            opacity: enter(0),
            transform: `translateY(${interpolate(enter(0), [0, 1], [40, 0])}px)`,
            maxWidth: vertical ? 900 : 1300,
          }}
        >
          {scene.title}
        </div>
        {scene.subtitle ? (
          <div
            style={{
              marginTop: 30,
              fontSize: vertical ? 42 : 40,
              lineHeight: 1.35,
              color: theme.muted,
              maxWidth: vertical ? 900 : 1200,
              opacity: enter(10),
            }}
          >
            {scene.subtitle}
          </div>
        ) : null}
        {scene.button ? (
          <div
            style={{
              marginTop: 52,
              background: theme.clayDark,
              color: "#fff",
              fontFamily: theme.fonts.display,
              fontWeight: 700,
              fontSize: vertical ? 46 : 42,
              padding: "24px 46px",
              borderRadius: 18,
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
          bottom: vertical ? 460 : 190,
          opacity: fade * enter(14),
        }}
      >
        <Mo size={vertical ? 260 : 300} />
      </div>
    </Background>
  );
};
