import React from "react";
import { AbsoluteFill } from "remotion";
import { Background } from "../components/Background";
import { SpeechBubbles } from "../components/SpeechBubbles";
import { ToastStack } from "../components/ToastStack";
import { SceneHeader } from "../components/VideoElements";
import { sizes } from "../theme";
import type { AlertsScene as AlertsData, Aspect, BrandConfig } from "../types";

/** Data-driven Notifications + Standalone Speech Bubbles scene. */
export const AlertsScene: React.FC<{
  scene: AlertsData;
  aspect: Aspect;
  brand?: BrandConfig;
}> = ({ scene, aspect, brand }) => {
  const { pad, vertical, square } = sizes(aspect);
  const hasToasts = Boolean(scene.toasts?.length);
  const hasBubbles = Boolean(scene.bubbles?.length);
  const both = hasToasts && hasBubbles;

  return (
    <Background brand={brand}>
      <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${pad}px`, paddingBottom: vertical ? 60 : 40 }}>
        <SceneHeader title={scene.title} aspect={aspect} brand={brand} />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: !both || vertical ? "1fr" : "1.1fr 0.9fr",
            gap: vertical ? 34 : square ? 28 : 48,
            alignItems: "center",
          }}
        >
          {hasToasts ? <ToastStack items={scene.toasts!} compact={vertical || square} brand={brand} /> : null}
          {hasBubbles ? (
            <SpeechBubbles
              items={scene.bubbles!}
              delay={hasToasts ? 12 : 6}
              compact={vertical || square}
              brand={brand}
            />
          ) : null}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
