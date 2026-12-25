import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Background } from "../components/Background";
import { SnapBox } from "../components/SnapBox";
import { SceneHeader } from "../components/VideoElements";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, AssetsScene as AssetsSceneData, BrandConfig } from "../types";

export const AssetsScene: React.FC<{
  scene: AssetsSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);

  const count = scene.items.length;
  const cols = vertical ? 2 : square ? 2 : count <= 3 ? count : count <= 4 ? 2 : 3;

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 70 : 60,
        }}
      >
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: vertical ? 24 : square ? 22 : 28,
          }}
        >
          {scene.items.map((item, i) => (
            <SnapBox
              key={i}
              preset={scene.motion || "punch-scale"}
              delay={4 + i * 5}
              enterFrames={11}
              exitFrames={9}
              durationInFrames={scene.durationInFrames}
              style={{
                background: "#FFFFFF",
                border: `2.5px solid ${t.line}`,
                borderRadius: 24,
                padding: vertical ? "28px 24px" : square ? "24px 22px" : "30px 28px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 18,
              }}
            >
              <div
                style={{
                  width: vertical ? 132 : square ? 112 : 140,
                  height: vertical ? 132 : square ? 112 : 140,
                  borderRadius: 22,
                  background: "#F4F2EA",
                  border: `2px solid ${t.line}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 16,
                }}
              >
                <Img
                  src={staticFile(item.image)}
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </div>
              <div
                style={{
                  fontFamily: t.fonts.display,
                  fontWeight: 800,
                  fontSize: vertical ? 30 : square ? 25 : 30,
                  color: item.accent || t.text,
                  textAlign: "center",
                  lineHeight: 1.15,
                }}
              >
                {item.label}
              </div>
            </SnapBox>
          ))}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
