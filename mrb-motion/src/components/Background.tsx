import React from "react";
import { AbsoluteFill } from "remotion";
import { resolveTheme } from "../theme";
import type { BrandConfig } from "../types";

/** Pure spotless #FFFFFF (or brand.bg) background — zero gradients, blobs, or shadows. */
export const Background: React.FC<{ brand?: BrandConfig; children?: React.ReactNode }> = ({
  brand,
  children,
}) => {
  const t = resolveTheme(brand);
  return (
    <AbsoluteFill style={{ backgroundColor: t.bg, fontFamily: t.fonts.body, color: t.text }}>
      {children}
    </AbsoluteFill>
  );
};
