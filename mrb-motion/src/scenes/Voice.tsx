import React from "react";
import { AbsoluteFill } from "remotion";
import { Background } from "../components/Background";
import { SnapBox } from "../components/SnapBox";
import { StampSeal } from "../components/StampSeal";
import { SceneHeader } from "../components/VideoElements";
import { VoiceWave } from "../components/VoiceWave";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, VoiceScene as VoiceData } from "../types";

/** Data-driven Voice & Audio Equalizer Waveform + optional Stamp & Tag tiles scene. */
export const VoiceScene: React.FC<{
  scene: VoiceData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const bars = scene.bars || (vertical ? 14 : square ? 18 : 26);

  return (
    <Background brand={brand}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${pad}px`, paddingBottom: vertical ? 60 : 40 }}>
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />

        <div style={{ display: "flex", flexDirection: "column", gap: 34, alignItems: "center" }}>
          <div
            style={{
              width: "100%",
              background: "#F7F6F1",
              borderRadius: 32,
              padding: vertical ? "44px 28px" : "50px 44px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 28,
            }}
          >
            <VoiceWave
              bars={bars}
              height={vertical ? 130 : 160}
              barWidth={vertical ? 16 : 18}
              gap={vertical ? 10 : 12}
              brand={brand}
            />
            {scene.badgeLabel ? (
              <StampSeal label={scene.badgeLabel} delay={12} rotate={-3} color={t.clayDark} fontSize={28} brand={brand} />
            ) : null}
          </div>

          {scene.tags?.length ? (
            <div
              style={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: vertical ? "1fr 1fr" : `repeat(${Math.min(4, scene.tags.length)}, 1fr)`,
                gap: 20,
              }}
            >
              {scene.tags.slice(0, 4).map((tag, idx) => (
                <SnapBox
                  key={idx}
                  preset="whip-up"
                  delay={8 + idx * 5}
                  durationInFrames={scene.durationInFrames}
                  style={{
                    background: "#FFFFFF",
                    border: `2.5px solid ${t.line}`,
                    borderBottom: "6px solid #D3CEC0",
                    borderRadius: 20,
                    padding: "20px 18px",
                    textAlign: "center",
                    fontFamily: t.fonts.display,
                    fontWeight: 800,
                    fontSize: vertical ? 26 : 28,
                    color: t.text,
                  }}
                >
                  {tag}
                </SnapBox>
              ))}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
