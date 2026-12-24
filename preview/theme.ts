import { theme as baseTheme } from "../mrb-motion/src/theme";
import type { Aspect, BrandConfig } from "./types";

export const defaultTheme = {
  ...baseTheme,
  bg: "#FFFFFF",
};

export type ResolvedTheme = typeof defaultTheme;

/** Merge optional BrandConfig overrides with the base MRB Motion theme. */
export const resolveTheme = (brand?: BrandConfig): ResolvedTheme => ({
  bg: brand?.colors?.bg ?? defaultTheme.bg,
  panel: brand?.colors?.panel ?? defaultTheme.panel,
  line: brand?.colors?.line ?? defaultTheme.line,
  text: brand?.colors?.text ?? defaultTheme.text,
  muted: brand?.colors?.muted ?? defaultTheme.muted,
  clay: brand?.colors?.clay ?? defaultTheme.clay,
  clayDark: brand?.colors?.clayDark ?? defaultTheme.clayDark,
  amber: brand?.colors?.amber ?? defaultTheme.amber,
  violet: brand?.colors?.violet ?? defaultTheme.violet,
  charcoal: brand?.colors?.charcoal ?? defaultTheme.charcoal,
  fonts: {
    display: brand?.fonts?.display ?? defaultTheme.fonts.display,
    body: brand?.fonts?.body ?? defaultTheme.fonts.body,
  },
});

export type LayoutSize = {
  width: number;
  height: number;
  pad: number;
  vertical: boolean;
  square: boolean;
  safeTop: number;
  safeBottom: number;
};

/** Dimensions and padding for 16:9, 9:16, and 1:1 formats (full-view vertical layout). */
export const sizes = (aspect: Aspect): LayoutSize => {
  if (aspect === "9:16") {
    return {
      width: 1080,
      height: 1920,
      pad: 64,
      vertical: true,
      square: false,
      safeTop: 84,
      safeBottom: 110,
    };
  }
  if (aspect === "1:1") {
    return {
      width: 1080,
      height: 1080,
      pad: 88,
      vertical: false,
      square: true,
      safeTop: 110,
      safeBottom: 150,
    };
  }
  return {
    width: 1920,
    height: 1080,
    pad: 140,
    vertical: false,
    square: false,
    safeTop: 110,
    safeBottom: 130,
  };
};

/** Format animated numeric strings cleanly while preserving prefix, commas, and suffix. */
export const formatAnimatedMetric = (rawValue: string, progress: number): string => {
  const match = rawValue.match(/^([^0-9.-]*)(-?[0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
  if (!match) return rawValue;
  const [, prefix, numText, suffix] = match;
  const hasCommas = numText.includes(",");
  const decimals = numText.includes(".") ? numText.split(".")[1].length : 0;
  const target = parseFloat(numText.replace(/,/g, ""));
  if (!Number.isFinite(target)) return rawValue;
  const current = target * Math.max(0, Math.min(1, progress));
  const rounded = decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
  if (!hasCommas) return `${prefix}${rounded}${suffix}`;
  const [intPart, decPart] = rounded.split(".");
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${prefix}${decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt}${suffix}`;
};

export const hexToRgba = (hex: string, alpha: number): string => {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(217,119,87,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
};
