import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { PhoneMockup } from "../components/PhoneMockup";
import { SceneHeader } from "../components/VideoElements";
import { snapOut } from "../motion";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, PhoneScene as PhoneSceneData } from "../types";

export const PhoneScene: React.FC<{
  scene: PhoneSceneData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const frame = useCurrentFrame();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const isPlayStore = scene.phone.frameStyle === "playstore";
  const hasHighlights = !vertical && Boolean(scene.highlights && scene.highlights.length > 0);

  const phoneScale = isPlayStore
    ? vertical
      ? 1.38
      : square
      ? 0.96
      : 1.08
    : vertical
    ? 1.38
    : square
    ? 0.92
    : 1.02;

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 50 : 40,
          paddingTop: vertical ? 70 : 0,
        }}
      >
        {vertical ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
            <div style={{ width: "100%" }}>
              <SceneHeader title={scene.title} aspect={aspect} brand={brand} marginBottom={0} />
            </div>
            <PhoneMockup phone={scene.phone} brand={brand} scale={phoneScale} />
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: square ? "1fr 1fr" : "1.05fr 0.95fr",
              gap: square ? 32 : 56,
              alignItems: "center",
            }}
          >
            <div>
              <SceneHeader
                title={scene.title}
                aspect={aspect}
                brand={brand}
                marginBottom={hasHighlights ? 32 : 0}
              />
              {hasHighlights ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  {scene.highlights!.slice(0, 3).map((item, i) => {
                    const p = snapOut((frame - (6 + i * 5)) / 10);
                    return (
                      <div
                        key={i}
                        style={{
                          opacity: p,
                          transform: `translateX(${interpolate(p, [0, 1], [-20, 0])}px)`,
                          background: "#FFFFFF",
                          border: `2.5px solid ${t.line}`,
                          borderRadius: 20,
                          padding: square ? "18px 22px" : "22px 26px",
                          display: "flex",
                          alignItems: "center",
                          gap: 18,
                        }}
                      >
                        <div
                          style={{
                            width: 16,
                            height: 16,
                            borderRadius: 4,
                            background: t.clay,
                            transform: "rotate(45deg)",
                            flexShrink: 0,
                          }}
                        />
                        <div
                          style={{
                            fontFamily: t.fonts.display,
                            fontSize: square ? 24 : 30,
                            fontWeight: 700,
                            color: t.text,
                            lineHeight: 1.25,
                          }}
                        >
                          {item}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <div style={{ display: "flex", justifyContent: "center" }}>
              <PhoneMockup phone={scene.phone} brand={brand} scale={phoneScale} />
            </div>
          </div>
        )}
      </AbsoluteFill>
    </Background>
  );
};
