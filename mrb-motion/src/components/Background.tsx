import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../theme";

export const Background: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  // very slow drift so the dot grid never feels frozen
  const drift = interpolate(frame, [0, 900], [0, 24], { extrapolateRight: "extend" });
  return (
    <AbsoluteFill style={{ background: theme.bg, fontFamily: theme.fonts.body, color: theme.text }}>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(#D6D1C2 2px, transparent 2.2px)",
          backgroundSize: "44px 44px",
          backgroundPosition: `${drift}px ${drift}px`,
          WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 60% 45%, #000 20%, transparent 80%)",
          maskImage: "radial-gradient(ellipse 80% 70% at 60% 45%, #000 20%, transparent 80%)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(900px 600px at 85% 15%, rgba(217,119,87,.16), transparent 70%), radial-gradient(800px 600px at 10% 95%, rgba(255,176,32,.10), transparent 70%)",
        }}
      />
      {children}
    </AbsoluteFill>
  );
};
