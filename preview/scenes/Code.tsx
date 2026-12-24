import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Mo } from "../../mrb-motion/src/components/Mo";
import { MotionAccents, SceneHeader, ThemedBackground } from "../components/VideoElements";
import { hexToRgba, resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, CodeScene as CodeSceneData } from "../types";

/** Bold motion-first Code/Terminal scene: big title + large readable terminal lines + Mo mascot. */
export const CodeScene: React.FC<{
  scene: CodeSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const card = spring({ frame: frame - 4, fps, config: { damping: 18, stiffness: 120 } });
  const blink = Math.floor(frame / 14) % 2 === 0 ? 1 : 0;
  const isTerminal = scene.mode !== "code";

  return (
    <ThemedBackground brand={brand}>
      <MotionAccents aspect={aspect} brand={brand} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 90 : 70,
        }}
      >
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />

        <div style={{ position: "relative" }}>
          {!vertical ? (
            <div style={{ position: "absolute", right: 26, top: -112, zIndex: 2 }}>
              <Mo size={135} />
            </div>
          ) : null}

          <div
            style={{
              opacity: card,
              transform: `translateY(${interpolate(card, [0, 1], [28, 0])}px)`,
              background: "#F7F6F1",
              borderRadius: 28,
              overflow: "hidden",
            }}
          >
            {/* Clean window dots bar (no tiny text labels) */}
            <div
              style={{
                background: "#ECEAE1",
                padding: "18px 28px",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{ width: 15, height: 15, borderRadius: "50%", background: t.clay }} />
              <span style={{ width: 15, height: 15, borderRadius: "50%", background: t.amber }} />
              <span style={{ width: 15, height: 15, borderRadius: "50%", background: "#C7C2B4" }} />
            </div>

            {/* Large readable lines */}
            <div
              style={{
                padding: vertical ? "30px 28px" : square ? "26px 28px" : "34px 38px",
                fontFamily: t.fonts.display,
                fontSize: vertical ? 32 : square ? 26 : 34,
                fontWeight: 700,
                lineHeight: 1.55,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {scene.lines.slice(0, 4).map((line, i) => {
                const lp = spring({
                  frame: frame - (8 + i * 9),
                  fps,
                  config: { damping: 200 },
                  durationInFrames: 16,
                });
                const isHl = scene.highlightLine === i + 1;
                const color =
                  line.kind === "prompt"
                    ? t.text
                    : line.kind === "ok"
                    ? t.clayDark
                    : line.kind === "comment" || line.kind === "dim"
                    ? t.muted
                    : t.charcoal;

                return (
                  <div
                    key={i}
                    style={{
                      opacity: lp,
                      transform: `translateX(${interpolate(lp, [0, 1], [-18, 0])}px)`,
                      background: isHl ? hexToRgba(t.clay, 0.13) : "transparent",
                      borderLeft: isHl ? `6px solid ${t.clay}` : "6px solid transparent",
                      padding: "6px 14px",
                      borderRadius: 10,
                      color,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    {!isTerminal ? (
                      <span style={{ color: t.muted, opacity: 0.45, minWidth: 28 }}>{i + 1}</span>
                    ) : null}
                    {line.kind === "ok" ? <span style={{ color: t.clayDark }}>●</span> : null}
                    <span>
                      {line.text}
                      {i === Math.min(scene.lines.length, 4) - 1 ? (
                        <span
                          style={{
                            display: "inline-block",
                            width: 14,
                            height: "0.95em",
                            background: t.clayDark,
                            verticalAlign: "-0.14em",
                            marginLeft: 8,
                            opacity: blink,
                          }}
                        />
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </ThemedBackground>
  );
};
