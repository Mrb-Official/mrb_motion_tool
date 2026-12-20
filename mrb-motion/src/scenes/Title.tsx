import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { TitleScene as T } from "../types";
import { Background } from "../components/Background";
import { sizes, theme } from "../theme";
import { titleSize } from "../components/fit";

export const TitleScene: React.FC<{ scene: T; aspect: "16:9" | "9:16" }> = ({ scene, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical } = sizes(aspect);

  const enter = (delay: number) =>
    spring({ frame: frame - delay, fps, config: { damping: 200 }, durationInFrames: 24 });
  const rise = (delay: number) => interpolate(enter(delay), [0, 1], [40, 0]);
  const line = interpolate(enter(10), [0, 1], [0, 1]);
  const out = interpolate(frame, [scene.durationInFrames - 8, scene.durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
  });

  return (
    <Background>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          opacity: out,
          paddingBottom: vertical ? 360 : 140,
        }}
      >
        {scene.kicker ? (
          <div
            style={{
              fontFamily: theme.fonts.display,
              fontWeight: 700,
              fontSize: vertical ? 38 : 34,
              color: theme.clayDark,
              letterSpacing: "0.04em",
              marginBottom: 28,
              opacity: enter(0),
              transform: `translateY(${rise(0)}px)`,
            }}
          >
            {scene.kicker}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 800,
            fontSize: titleSize(scene.title, vertical),
            lineHeight: 1.06,
            letterSpacing: "-0.03em",
            opacity: enter(4),
            transform: `translateY(${rise(4)}px)`,
          }}
        >
          {scene.title}
        </div>
        <div
          style={{
            height: 8,
            width: 220 * line,
            background: theme.clay,
            borderRadius: 4,
            marginTop: 40,
          }}
        />
        {scene.subtitle ? (
          <div
            style={{
              marginTop: 36,
              fontSize: vertical ? 42 : 40,
              lineHeight: 1.35,
              color: theme.muted,
              maxWidth: vertical ? 900 : 1300,
              opacity: enter(16),
              transform: `translateY(${rise(16)}px)`,
            }}
          >
            {scene.subtitle}
          </div>
        ) : null}
      </AbsoluteFill>
    </Background>
  );
};
