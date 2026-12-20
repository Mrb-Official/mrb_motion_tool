// MRB Motion v1 theme: warm white, terracotta accent.
export const theme = {
  bg: "#FAF9F5",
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

export const sizes = (aspect: "16:9" | "9:16") =>
  aspect === "16:9"
    ? { width: 1920, height: 1080, pad: 140, vertical: false }
    : { width: 1080, height: 1920, pad: 80, vertical: true };
