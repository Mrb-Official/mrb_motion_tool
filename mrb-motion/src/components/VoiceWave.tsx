import React from "react";
import { useCurrentFrame } from "remotion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

export type VoiceWaveProps = {
  bars?: number;
  height?: number;
  barWidth?: number;
  gap?: number;
  active?: boolean;
  brand?: BrandConfig;
};

/** 13. Live animated multi-bar voice & audio equalizer waveform. */
export const VoiceWave: React.FC<VoiceWaveProps> = ({
  bars = 24,
  height = 140,
  barWidth = 14,
  gap = 10,
  active = true,
  brand,
}) => {
  const frame = useCurrentFrame();
  const t = resolveTheme(brand);
  const colors = [t.clay, t.clayDark, t.charcoal, t.amber, t.violet];

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap, height }}>
      {Array.from({ length: bars }).map((_, idx) => {
        const phase = frame * 0.28 + idx * 0.55;
        const amp = active ? 0.22 + 0.78 * Math.abs(Math.sin(phase) * Math.cos(phase * 0.5 + idx)) : 0.2;
        const barH = Math.max(18, Math.round(height * amp));

        return (
          <div
            key={idx}
            style={{
              width: barWidth,
              height: barH,
              borderRadius: barWidth / 2,
              background: colors[idx % colors.length],
            }}
          />
        );
      })}
    </div>
  );
};
