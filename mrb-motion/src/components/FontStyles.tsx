import React, { useEffect } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

const FONT_CSS = `
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('${staticFile("fonts/jetbrains-mono-latin-400.woff2")}') format('woff2');
}
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url('${staticFile("fonts/jetbrains-mono-latin-500.woff2")}') format('woff2');
}
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url('${staticFile("fonts/jetbrains-mono-latin-700.woff2")}') format('woff2');
}
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 800;
  font-display: swap;
  src: url('${staticFile("fonts/jetbrains-mono-latin-800.woff2")}') format('woff2');
}
@font-face {
  font-family: 'IBM Plex Sans';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('${staticFile("fonts/ibm-plex-sans-latin-400.woff2")}') format('woff2');
}
@font-face {
  font-family: 'IBM Plex Sans';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url('${staticFile("fonts/ibm-plex-sans-latin-500.woff2")}') format('woff2');
}
@font-face {
  font-family: 'IBM Plex Sans';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url('${staticFile("fonts/ibm-plex-sans-latin-700.woff2")}') format('woff2');
}
@font-face {
  font-family: 'Noto Sans Devanagari';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url('${staticFile("fonts/noto-sans-devanagari-devanagari-500.woff2")}') format('woff2');
}
@font-face {
  font-family: 'Noto Sans Devanagari';
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url('${staticFile("fonts/noto-sans-devanagari-devanagari-700.woff2")}') format('woff2');
}
`;

/** Ensures bundled JetBrains Mono, IBM Plex Sans, and Devanagari fonts load deterministically offline & online. */
export const FontStyles: React.FC = () => {
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts?.ready) return;
    const handle = delayRender("Loading bundled fonts");
    document.fonts.ready
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, []);

  return <style dangerouslySetInnerHTML={{ __html: FONT_CSS }} />;
};
