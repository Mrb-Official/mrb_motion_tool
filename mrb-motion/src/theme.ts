import type { Aspect, BrandConfig } from "./types";

// MRB Motion v2 theme: pure plain white canvas, terracotta & charcoal accents.
export const theme = {
  bg: "#FFFFFF",
  panel: "#FFFFFF",
  line: "#E3E0D5",
  text: "#1F1E1D",
  muted: "#66635A",
  clay: "#D97757",
  clayDark: "#C15F3C",
  amber: "#FFB020",
  violet: "#7C6CFF",
  charcoal: "#2B2926",
  fonts: {
    display:
      "'JetBrains Mono','SF Mono',Menlo,Consolas,'Noto Sans Devanagari','Noto Sans',monospace",
    body: "'IBM Plex Sans','Segoe UI',system-ui,-apple-system,'Noto Sans Devanagari','Noto Sans',sans-serif",
  },
};

export const defaultTheme = theme;
export type ResolvedTheme = typeof theme;

/** Merge optional BrandConfig overrides with the base MRB Motion theme. */
export const resolveTheme = (brand?: BrandConfig): ResolvedTheme => ({
  bg: brand?.colors?.bg ?? theme.bg,
  panel: brand?.colors?.panel ?? theme.panel,
  line: brand?.colors?.line ?? theme.line,
  text: brand?.colors?.text ?? theme.text,
  muted: brand?.colors?.muted ?? theme.muted,
  clay: brand?.colors?.clay ?? theme.clay,
  clayDark: brand?.colors?.clayDark ?? theme.clayDark,
  amber: brand?.colors?.amber ?? theme.amber,
  violet: brand?.colors?.violet ?? theme.violet,
  charcoal: brand?.colors?.charcoal ?? theme.charcoal,
  fonts: {
    display: brand?.fonts?.display ?? theme.fonts.display,
    body: brand?.fonts?.body ?? theme.fonts.body,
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

/** Dimensions and layout padding for 16:9, 9:16, and 1:1 formats. */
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
