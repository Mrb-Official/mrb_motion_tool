import React from "react";
import { IFrame } from "remotion";
import { type SnapPreset } from "../motion";
import { hexToRgba, resolveTheme } from "../theme";
import type { BrandConfig } from "../types";
import { SnapBox } from "./SnapBox";

export const BROWSER_VIEWPORTS = {
  desktop: { width: 1440, height: 900, label: "1440×900" },
  laptop: { width: 1280, height: 720, label: "1280×720" },
  fullhd: { width: 1920, height: 1080, label: "1920×1080" },
  mobile: { width: 390, height: 844, label: "390×844" },
} as const;

export type BrowserViewportPreset = keyof typeof BROWSER_VIEWPORTS;

export type BrowserWindowProps = {
  viewport?: BrowserViewportPreset | { width: number; height: number; label?: string };
  displayWidth?: number;
  url?: string;
  liveUrl?: string;
  chrome?: "standard" | "minimal" | "viewport-only";
  showViewportSize?: boolean;
  motion?: SnapPreset;
  delay?: number;
  durationInFrames?: number;
  disableExit?: boolean;
  brand?: BrandConfig;
  children?: React.ReactNode;
};

/**
 * Reusable Browser Viewport container: renders any website (`liveUrl` via `<IFrame>`) or React UI (`children`)
 * at a real running viewport size (`1440×900`, `1280×720`, `1920×1080`, `390×844`), scaled cleanly.
 */
export const BrowserWindow: React.FC<BrowserWindowProps> = ({
  viewport = "desktop",
  displayWidth = 1040,
  url = "https://mrb.motion",
  liveUrl,
  chrome = "standard",
  showViewportSize = true,
  motion = "whip-up",
  delay = 0,
  durationInFrames,
  disableExit = false,
  brand,
  children,
}) => {
  const t = resolveTheme(brand);
  const vp =
    typeof viewport === "string"
      ? BROWSER_VIEWPORTS[viewport]
      : { width: viewport.width, height: viewport.height, label: viewport.label || `${viewport.width}×${viewport.height}` };

  const scale = displayWidth / vp.width;
  const barHeight = chrome === "viewport-only" ? 0 : chrome === "minimal" ? 44 : 52;
  const renderedHeight = barHeight + vp.height * scale;

  return (
    <SnapBox
      preset={motion}
      delay={delay}
      durationInFrames={durationInFrames}
      disableExit={disableExit}
      style={{ width: displayWidth, flexShrink: 0 }}
    >
      <div
        style={{
          width: displayWidth,
          height: renderedHeight,
          background: "#FFFFFF",
          border: `2.5px solid ${t.line}`,
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 22px 48px -24px rgba(31,30,29,.22)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {chrome !== "viewport-only" ? (
          <div
            style={{
              height: barHeight,
              background: "#F7F6F1",
              borderBottom: `2px solid ${t.line}`,
              padding: "0 18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 14,
              flexShrink: 0,
            }}
          >
            {chrome === "standard" ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 12, height: 12, borderRadius: "50%", background: t.clay }} />
                <span style={{ width: 12, height: 12, borderRadius: "50%", background: t.amber }} />
                <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#CFCAC0" }} />
              </div>
            ) : null}

            <div
              style={{
                flex: 1,
                maxWidth: 520,
                height: 30,
                background: "#FFFFFF",
                border: `1.5px solid ${t.line}`,
                borderRadius: 9,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "0 12px",
                fontFamily: t.fonts.display,
                fontSize: 14,
                fontWeight: 600,
                color: t.muted,
                overflow: "hidden",
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: t.clay }} />
              <span>{url}</span>
            </div>

            {showViewportSize ? (
              <div
                style={{
                  fontFamily: t.fonts.display,
                  fontSize: 13,
                  fontWeight: 800,
                  color: t.clayDark,
                  background: hexToRgba(t.clay, 0.12),
                  padding: "4px 10px",
                  borderRadius: 7,
                  flexShrink: 0,
                }}
              >
                {vp.label}
              </div>
            ) : (
              <div style={{ width: 42 }} />
            )}
          </div>
        ) : null}

        <div
          style={{
            width: displayWidth,
            height: vp.height * scale,
            position: "relative",
            overflow: "hidden",
            background: "#FFFFFF",
          }}
        >
          <div
            style={{
              width: vp.width,
              height: vp.height,
              transformOrigin: "top left",
              transform: `scale(${scale})`,
              position: "relative",
              background: "#FFFFFF",
            }}
          >
            {liveUrl ? (
              <IFrame
                src={liveUrl}
                style={{ width: vp.width, height: vp.height, border: 0, background: "#FFFFFF" }}
              />
            ) : (
              children
            )}
          </div>
        </div>
      </div>
    </SnapBox>
  );
};
