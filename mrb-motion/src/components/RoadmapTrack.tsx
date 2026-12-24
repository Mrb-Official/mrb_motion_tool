import React from "react";
import { useCurrentFrame } from "remotion";
import { snapOut } from "../motion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type RoadmapMilestone = {
  tag: string;
  title: string;
};

export type RoadmapTrackProps = {
  milestones: RoadmapMilestone[];
  vertical?: boolean;
  delay?: number;
  brand?: BrandConfig;
};

/** 11. Continuous animated milestone line connecting nodes (`Q1 -> Q2 -> Q3 -> Q4`). */
export const RoadmapTrack: React.FC<RoadmapTrackProps> = ({
  milestones,
  vertical = false,
  delay = 6,
  brand,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);
  const lineP = snapOut((frame - delay) / 30);

  if (vertical) {
    return (
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 34, paddingLeft: 24 }}>
        <div style={{ position: "absolute", left: 48, top: 28, bottom: 28, width: 8, background: "#E7E4DA", borderRadius: 4 }}>
          <div style={{ width: "100%", height: `${lineP * 100}%`, background: t.clay, borderRadius: 4 }} />
        </div>
        {milestones.map((m, idx) => {
          const np = snapOut((frame - (delay + idx * 8)) / 10);
          return (
            <div key={idx} style={{ display: "flex", alignItems: "center", gap: 26, opacity: np, transform: `scale(${0.88 + 0.12 * np})` }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: "50%",
                  background: idx === milestones.length - 1 ? t.clay : t.charcoal,
                  border: "5px solid #FFFFFF",
                  color: "#FFFFFF",
                  fontFamily: t.fonts.display,
                  fontWeight: 800,
                  fontSize: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 2,
                  flexShrink: 0,
                }}
              >
                {m.tag}
              </div>
              <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: 38, color: t.text }}>
                {m.title}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div style={{ position: "relative", paddingTop: 12 }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 52, height: 10, background: "#E7E4DA", borderRadius: 5 }}>
        <div style={{ height: "100%", width: `${lineP * 100}%`, background: t.clay, borderRadius: 5 }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${milestones.length}, minmax(0, 1fr))`, gap: 24, position: "relative" }}>
        {milestones.map((m, idx) => {
          const np = snapOut((frame - (delay + idx * 8)) / 10);
          const isHighlight = idx === milestones.length - 1;
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 20,
                opacity: np,
                transform: `translate3d(0, ${(1 - np) * 28}px, 0)`,
              }}
            >
              <div
                style={{
                  width: 82,
                  height: 82,
                  borderRadius: "50%",
                  background: isHighlight ? t.clay : t.charcoal,
                  border: "6px solid #FFFFFF",
                  color: "#FFFFFF",
                  fontFamily: t.fonts.display,
                  fontWeight: 800,
                  fontSize: 26,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 12px 24px -14px rgba(31,30,29,.35)",
                }}
              >
                {m.tag}
              </div>
              <div style={{ fontFamily: t.fonts.display, fontWeight: 800, fontSize: 34, color: t.text, lineHeight: 1.15 }}>
                {m.title}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
