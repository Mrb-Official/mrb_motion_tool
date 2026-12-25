import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Background } from "../components/Background";
import { SceneHeader } from "../components/VideoElements";
import { snapOut } from "../motion";
import { resolveTheme, sizes } from "../theme";
import type { Aspect, BrandConfig, CompareColumn, CompareScene as CompareData } from "../types";

export const CompareScene: React.FC<{ scene: CompareData; aspect: Aspect; brand?: BrandConfig }> = ({
  scene,
  aspect,
  brand,
}) => {
  const frame = useCurrentFrame();
  const { pad, vertical, square } = sizes(aspect);
  const t = resolveTheme(brand);
  const showVs = !vertical && Boolean(scene.right.highlight || scene.left.highlight);
  const vsPop = snapOut((frame - 10) / 10);

  const renderCard = (col: CompareColumn, side: "left" | "right") => {
    const enter = snapOut((frame - (side === "left" ? 3 : 8)) / 10);
    const highlight = Boolean(col.highlight);

    return (
      <div
        style={{
          flex: 1,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
          background: "#FFFFFF",
          border: `2.5px solid ${highlight ? t.clay : t.line}`,
          borderRadius: 24,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            background: highlight ? "#FDF3EE" : "#F4F2EA",
            borderBottom: `2px solid ${highlight ? t.clay : t.line}`,
            padding: vertical ? "18px 26px" : square ? "16px 22px" : "20px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div
            style={{
              fontFamily: t.fonts.display,
              fontWeight: 800,
              fontSize: vertical ? 32 : square ? 26 : 32,
              letterSpacing: "-0.02em",
              color: highlight ? t.clayDark : t.text,
            }}
          >
            {col.label}
          </div>
          {col.badge ? (
            <div
              style={{
                background: highlight ? t.clay : t.charcoal,
                color: "#FFFFFF",
                fontFamily: t.fonts.display,
                fontWeight: 700,
                fontSize: vertical ? 18 : 16,
                padding: "5px 12px",
                borderRadius: 8,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              {col.badge}
            </div>
          ) : null}
        </div>

        <div
          style={{
            padding: vertical ? "24px 26px 28px" : square ? "22px 22px" : "28px 28px 32px",
            display: "flex",
            flexDirection: "column",
            gap: vertical ? 18 : square ? 14 : 20,
          }}
        >
          {col.points.slice(0, 4).map((pt, i) => {
            const p = snapOut((frame - (10 + i * 4)) / 10);
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-12, 0])}px)`,
                }}
              >
                <span
                  style={{
                    flex: "0 0 auto",
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    background: highlight ? t.clay : "#F4F2EA",
                    color: highlight ? "#FFFFFF" : t.muted,
                    fontFamily: t.fonts.display,
                    fontWeight: 800,
                    fontSize: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 4,
                  }}
                >
                  {highlight ? "✓" : "—"}
                </span>
                <div
                  style={{
                    fontFamily: t.fonts.display,
                    fontWeight: highlight ? 700 : 600,
                    fontSize: vertical ? 28 : square ? 22 : 26,
                    lineHeight: 1.32,
                    color: highlight ? t.text : t.muted,
                  }}
                >
                  {pt}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <Background brand={brand}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: `0 ${pad}px`,
          paddingBottom: vertical ? 70 : 40,
        }}
      >
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: vertical ? "column" : "row",
            gap: vertical ? 22 : 28,
            alignItems: "stretch",
          }}
        >
          {renderCard(scene.left, "left")}
          {renderCard(scene.right, "right")}

          {showVs ? (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                transform: `translate(-50%, -50%) scale(${vsPop})`,
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "#FFFFFF",
                border: `2.5px solid ${t.line}`,
                color: t.charcoal,
                fontFamily: t.fonts.display,
                fontWeight: 800,
                fontSize: 19,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              VS
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
