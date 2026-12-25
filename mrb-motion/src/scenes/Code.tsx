import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Background } from "../components/Background";
import { Mo } from "../components/Mo";
import { HighlightedText } from "../components/TextHighlighter";
import { expoOut, snapOut } from "../motion";
import { hexToRgba, resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, CodeScene as CodeSceneData } from "../types";

export const CodeScene: React.FC<{
  scene: CodeSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const card = spring({ frame: frame - 2, fps, config: { damping: 20, stiffness: 140 } });
  const blink = Math.floor(frame / 12) % 2 === 0 ? 1 : 0;
  const isTerminal = scene.mode !== "code";

  const lines = scene.lines.slice(0, 6);
  const promptIdx = lines.findIndex((l) => l.kind === "prompt");
  const promptText = promptIdx >= 0 ? lines[promptIdx].text : "";
  const typeStart = 8;
  const typeFrames = Math.min(72, Math.max(24, Math.round(promptText.length * 1.45)));
  const typedFrac = isTerminal && promptText ? snapOut((frame - typeStart) / typeFrames) : 1;
  const typedCount = Math.floor(typedFrac * promptText.length);
  const stepsStart = isTerminal && promptText ? typeStart + typeFrames + 6 : 12;

  const nonPromptLines = lines.filter((_, idx) => idx !== promptIdx);
  const stepInterval = 22;
  const progressStart = stepsStart + nonPromptLines.length * stepInterval + 6;
  const showProgress = isTerminal && (scene.progress !== false || Boolean(scene.output));
  const progressPct = expoOut((frame - progressStart) / 44);
  const doneFrame = progressStart + 46;
  const hasHighlight = /\{\{[^}]+\}\}/.test(scene.title);

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${vertical ? 76 : pad}px`,
          paddingBottom: vertical ? 110 : 60,
        }}
      >
        {/* Top row: 2-line headline left + perched Mo right */}
        <div
          style={{
            position: "relative",
            marginBottom: vertical ? 28 : 26,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              fontFamily: t.fonts.display,
              fontWeight: 700,
              fontSize: vertical ? 58 : square ? 50 : 60,
              lineHeight: 1.22,
              letterSpacing: "-0.025em",
              color: t.text,
              whiteSpace: "pre-line",
            }}
          >
            {hasHighlight ? (
              <HighlightedText text={scene.title} variant={scene.highlight || "accent"} delay={4} brand={brand} />
            ) : (
              scene.title
            )}
          </div>
        </div>

        <div style={{ position: "relative" }}>
          {/* Mo standing directly on top-right edge of the terminal card */}
          <div
            style={{
              position: "absolute",
              right: vertical ? 18 : 34,
              bottom: "100%",
              marginBottom: -10,
              zIndex: 3,
              opacity: card,
              transform: `translateY(${interpolate(card, [0, 1], [14, 0])}px)`,
            }}
          >
            <Mo size={vertical ? 235 : 155} mode="perched" showGroundShadow={false} />
          </div>

          <div
            style={{
              opacity: card,
              transform: `translateY(${interpolate(card, [0, 1], [22, 0])}px)`,
              background: "#FFFFFF",
              border: `2.5px solid ${t.line}`,
              borderRadius: 24,
              overflow: "hidden",
            }}
          >
            {/* Minimal muted top bar with solid taupe dots */}
            <div
              style={{
                background: "#F4F2EA",
                borderBottom: `2px solid ${t.line}`,
                padding: "16px 26px",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <span style={{ width: 14, height: 14, borderRadius: "50%", background: "#D5D0C3" }} />
              <span style={{ width: 14, height: 14, borderRadius: "50%", background: "#D5D0C3" }} />
              <span style={{ width: 14, height: 14, borderRadius: "50%", background: "#D5D0C3" }} />
              <span
                style={{
                  marginLeft: 14,
                  fontFamily: t.fonts.display,
                  fontWeight: 700,
                  fontSize: vertical ? 24 : 20,
                  color: "#66635A",
                }}
              >
                {scene.filename || brand?.shortName || "mrb-motion"}
              </span>
            </div>

            <div
              style={{
                padding: vertical ? "36px 36px 40px" : square ? "28px 28px" : "36px 40px",
                fontFamily: t.fonts.display,
                fontSize: vertical ? 32 : square ? 25 : 32,
                fontWeight: 500,
                lineHeight: 1.58,
                display: "flex",
                flexDirection: "column",
                gap: 16,
                minHeight: vertical ? 460 : undefined,
              }}
            >
              {/* Prompt line wrapped with clean 2ch hanging indent */}
              {promptIdx >= 0 ? (
                <div
                  style={{
                    color: t.text,
                    fontWeight: 500,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    paddingLeft: "2ch",
                    textIndent: "-2ch",
                  }}
                >
                  <span>{promptText.slice(0, typedCount)}</span>
                  <span
                    style={{
                      display: "inline-block",
                      width: 15,
                      height: "1.04em",
                      background: t.clay,
                      verticalAlign: "-0.18em",
                      marginLeft: 2,
                      opacity: frame < stepsStart + 8 ? 1 : blink,
                    }}
                  />
                </div>
              ) : null}

              {/* Sequential status/code lines: orange dot ● + dark label + muted metadata */}
              {nonPromptLines.map((line, i) => {
                const lineDelay = stepsStart + i * stepInterval;
                const lp = snapOut((frame - lineDelay) / 10);
                if (frame < lineDelay) return null;

                const isHl = scene.highlightLine === i + 1;
                const [mainLabel, ...restMeta] = line.text.split(/\s{2,}/);
                const metaText = restMeta.join("  ");

                return (
                  <div
                    key={i}
                    style={{
                      opacity: lp,
                      transform: `translateX(${interpolate(lp, [0, 1], [-12, 0])}px)`,
                      background: isHl ? hexToRgba(t.clay, 0.1) : "transparent",
                      borderLeft: isHl ? `5px solid ${t.clay}` : "none",
                      padding: isHl ? "4px 12px" : 0,
                      borderRadius: 8,
                      whiteSpace: "pre-wrap",
                      wordBreak: "break-word",
                      display: "flex",
                      alignItems: "baseline",
                      gap: 14,
                    }}
                  >
                    {!isTerminal ? (
                      <span style={{ color: t.muted, opacity: 0.45, minWidth: 28 }}>{i + 1}</span>
                    ) : line.kind === "ok" ? (
                      <span style={{ color: t.clay, fontSize: "0.72em", flexShrink: 0 }}>●</span>
                    ) : null}
                    <span style={{ color: line.kind === "comment" || line.kind === "dim" ? t.muted : t.text }}>
                      <span>{mainLabel}</span>
                      {metaText ? (
                        <span style={{ color: "#78736A", marginLeft: 18 }}>{metaText}</span>
                      ) : null}
                    </span>
                  </div>
                );
              })}

              {/* Animated terracotta progress bar */}
              {showProgress && frame >= progressStart ? (
                <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 20 }}>
                  <div style={{ height: 18, width: "100%", borderRadius: 9, background: "#EFECE3", overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${progressPct * 100}%`,
                        background: t.clay,
                        borderRadius: 9,
                      }}
                    />
                  </div>
                  {scene.output && frame >= doneFrame ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        fontWeight: 700,
                        color: t.text,
                        opacity: snapOut((frame - doneFrame) / 8),
                      }}
                    >
                      <span style={{ color: t.clay, fontWeight: 800 }}>✓</span>
                      <span>{scene.output}</span>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </Background>
  );
};
