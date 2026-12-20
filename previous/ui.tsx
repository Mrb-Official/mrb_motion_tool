import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../mrb-motion/src/components/Background";
import { Mo } from "../mrb-motion/src/components/Mo";
import { sizes, theme } from "../mrb-motion/src/theme";
import type { StatsScene, QuoteScene } from "./types";

const grain =
  'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'180\' height=\'180\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.9\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")';

const accents = [theme.clay, theme.violet, theme.amber];

export const V2Overlay: React.FC<{
  aspect: "16:9" | "9:16";
  index: number;
  total: number;
  label: string;
}> = ({ aspect, index, total, label }) => {
  const frame = useCurrentFrame();
  const { pad, vertical } = sizes(aspect);
  const spin = interpolate(frame, [0, 180], [0, 180], { extrapolateRight: "clamp" });
  const progress = (frame + 1) / total;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(680px 480px at 10% 6%, rgba(124,108,255,.15), transparent 70%), radial-gradient(620px 460px at 92% 92%, rgba(217,119,87,.13), transparent 70%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: pad,
          top: vertical ? 66 : 58,
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: 4,
            background: theme.clay,
            transform: `rotate(${45 + spin}deg)`,
          }}
        />
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 800,
            fontSize: vertical ? 26 : 23,
            letterSpacing: "0.18em",
            color: theme.charcoal,
          }}
        >
          MRB / MOTION
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: pad,
          top: vertical ? 66 : 58,
          fontFamily: theme.fonts.display,
          fontSize: vertical ? 24 : 21,
          letterSpacing: "0.14em",
          color: theme.muted,
        }}
      >
        {String(index + 1).padStart(2, "0")}
        <span style={{ opacity: 0.35 }}> / </span>
        {String(total).padStart(2, "0")}
      </div>
      <div
        style={{
          position: "absolute",
          left: pad,
          bottom: vertical ? 250 : 30,
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: theme.fonts.display,
          fontSize: vertical ? 20 : 18,
          letterSpacing: "0.16em",
          color: theme.muted,
        }}
      >
        <span>{label.toUpperCase()}</span>
        <span style={{ width: 42, height: 2, background: theme.line }} />
        <span style={{ color: theme.clayDark }}>V2</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: pad,
          right: pad,
          bottom: vertical ? 232 : 14,
          height: 3,
          borderRadius: 2,
          background: theme.line,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, progress * 100)}%`,
            height: "100%",
            borderRadius: 2,
            background: theme.clay,
          }}
        />
      </div>
      <AbsoluteFill style={{ opacity: 0.05, backgroundImage: grain, backgroundSize: "180px 180px" }} />
    </AbsoluteFill>
  );
};

export const StatsScene: React.FC<{ scene: StatsScene; aspect: "16:9" | "9:16" }> = ({ scene, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical } = sizes(aspect);
  const head = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 20 });
  const cols = Math.min(scene.items.length, 3);

  return (
    <Background>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 330 : 120,
          opacity: head,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 800,
            fontSize: vertical ? 64 : 68,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            marginBottom: vertical ? 54 : 50,
            transform: `translateY(${interpolate(head, [0, 1], [28, 0])}px)`,
          }}
        >
          {scene.title}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: vertical ? 24 : 32 }}>
          {scene.items.map((item, i) => {
            const p = spring({ frame: frame - (10 + i * 8), fps, config: { damping: 200 }, durationInFrames: 26 });
            const number = parseFloat(item.value.replace(/[^0-9.]/g, "")) || 0;
            const suffix = item.value.replace(/[0-9.]/g, "");
            return (
              <div
                key={i}
                style={{
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [34, 0])}px)`,
                  background: "rgba(255,255,255,.9)",
                  border: `2px solid ${theme.line}`,
                  borderRadius: 26,
                  padding: vertical ? "44px 28px" : "38px 34px",
                  boxShadow: "0 24px 50px -30px rgba(31,30,29,.45)",
                }}
              >
                <div style={{ width: 46, height: 6, borderRadius: 3, background: accents[i % 3], marginBottom: 30 }} />
                <div
                  style={{
                    fontFamily: theme.fonts.display,
                    fontWeight: 800,
                    fontSize: vertical ? 74 : 88,
                    letterSpacing: "-0.05em",
                    lineHeight: 1,
                  }}
                >
                  {Math.round(number * p)}
                  {suffix}
                </div>
                <div style={{ marginTop: 14, fontSize: vertical ? 32 : 29, color: theme.muted, lineHeight: 1.25 }}>
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Background>
  );
};

export const QuoteScene: React.FC<{ scene: QuoteScene; aspect: "16:9" | "9:16" }> = ({ scene, aspect }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical } = sizes(aspect);
  const p = spring({ frame: frame - 4, fps, config: { damping: 200 }, durationInFrames: 24 });
  const mark = spring({ frame: frame - 12, fps, config: { damping: 200 }, durationInFrames: 24 });

  return (
    <Background>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 330 : 120,
          opacity: p,
        }}
      >
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontWeight: 700,
            fontSize: vertical ? 24 : 22,
            letterSpacing: "0.2em",
            color: theme.clayDark,
            marginBottom: 34,
          }}
        >
          {scene.title}
        </div>
        <div
          style={{
            fontFamily: theme.fonts.display,
            fontSize: vertical ? 190 : 220,
            lineHeight: 0.55,
            color: theme.clay,
            opacity: 0.25 * mark,
            transform: `translateY(${interpolate(mark, [0, 1], [20, 0])}px)`,
          }}
        >
          &ldquo;
        </div>
        <div
          style={{
            marginTop: vertical ? 34 : 26,
            fontSize: vertical ? 64 : 76,
            lineHeight: 1.18,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            maxWidth: vertical ? 900 : 1400,
            transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
          }}
        >
          {scene.quote}
        </div>
        {scene.by ? (
          <div style={{ marginTop: 48, display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 72, height: 4, background: theme.clay }} />
            <div
              style={{
                fontFamily: theme.fonts.display,
                fontSize: vertical ? 30 : 27,
                letterSpacing: "0.06em",
                color: theme.muted,
              }}
            >
              {scene.by}
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
      <div style={{ position: "absolute", right: pad, bottom: vertical ? 320 : 120, opacity: 0.9 }}>
        <Mo size={vertical ? 180 : 210} />
      </div>
    </Background>
  );
};
