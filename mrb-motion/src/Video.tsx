import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BackgroundMusic, SceneAudio } from "./components/AudioLayer";
import { Captions } from "./components/Captions";
import { FontStyles } from "./components/FontStyles";
import { TransitionWipe } from "./components/TransitionWipe";
import { BrandWatermark, CommandPill, LowerThird, SafeZoneGuide } from "./components/VideoElements";
import { FLOW_OVERLAP, computeFlowTimeline, expoInOut } from "./motion";
import { AlertsScene } from "./scenes/Alerts";
import { AssetsScene } from "./scenes/Assets";
import { BrowserScene } from "./scenes/Browser";
import { BulletsScene } from "./scenes/Bullets";
import { ChartScene } from "./scenes/Chart";
import { CodeScene } from "./scenes/Code";
import { CompareScene } from "./scenes/Compare";
import { CtaScene } from "./scenes/Cta";
import { KineticScene } from "./scenes/Kinetic";
import { OfferScene } from "./scenes/Offer";
import { PhoneScene } from "./scenes/Phone";
import { PromptScene } from "./scenes/Prompt";
import { QuoteScene } from "./scenes/Quote";
import { RoadmapScene } from "./scenes/Roadmap";
import { SpotlightScene } from "./scenes/Spotlight";
import { StatScene, StatsScene } from "./scenes/Stat";
import { StepsScene } from "./scenes/Steps";
import { TitleScene } from "./scenes/Title";
import { VoiceScene } from "./scenes/Voice";
import { resolveTheme, sizes } from "./theme";
import type { Aspect, BrandConfig, Scene, VideoProps } from "./types";

const FlowSceneFrame: React.FC<{
  aspect: Aspect;
  brand?: BrandConfig;
  durationInFrames: number;
  overlapIn: number;
  overlapOut: number;
  inMode: string;
  outMode: string;
  children: React.ReactNode;
}> = ({ aspect, brand, durationInFrames, overlapIn, overlapOut, inMode, outMode, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = sizes(aspect);
  const t = resolveTheme(brand);

  // Incoming motion during first `overlapIn` frames
  const pIn = overlapIn > 0 ? expoInOut(frame / overlapIn) : 1;
  // Outgoing motion during last `overlapOut` frames
  const outStart = durationInFrames - overlapOut;
  const pOut = overlapOut > 0 && frame >= outStart ? expoInOut((frame - outStart) / overlapOut) : 0;

  let tx = 0;
  let ty = 0;
  let scale = 1;
  let opacity = 1;

  if (overlapIn > 0 && frame < overlapIn && inMode !== "curtain" && inMode !== "none") {
    if (inMode === "whip-left") tx += interpolate(pIn, [0, 1], [width, 0]);
    else if (inMode === "whip-right") tx += interpolate(pIn, [0, 1], [-width, 0]);
    else if (inMode === "crane-up") ty += interpolate(pIn, [0, 1], [height, 0]);
    else if (inMode === "zoom-morph") {
      scale *= interpolate(pIn, [0, 1], [0.88, 1]);
      opacity *= pIn;
    }
  }

  if (overlapOut > 0 && frame >= outStart && outMode !== "curtain" && outMode !== "none") {
    if (outMode === "whip-left") tx += interpolate(pOut, [0, 1], [0, -width]);
    else if (outMode === "whip-right") tx += interpolate(pOut, [0, 1], [0, width]);
    else if (outMode === "crane-up") ty += interpolate(pOut, [0, 1], [0, -height]);
    else if (outMode === "zoom-morph") {
      scale *= interpolate(pOut, [0, 1], [1, 1.14]);
      opacity *= 1 - pOut;
    }
  }

  // Curtain mode: one smooth right-to-left solid sweep over overlapIn (covers +102%->0%, swaps scene at 0.5, uncovers 0%->-102%)
  const inCurtain = inMode === "curtain" && overlapIn > 0 && frame < overlapIn;
  const curtainX = inCurtain ? interpolate(pIn, [0, 1], [102, -102]) : null;
  const curtainContentOpacity = inCurtain ? (pIn >= 0.5 ? 1 : 0) : 1;

  return (
    <AbsoluteFill
      style={{
        opacity: opacity * curtainContentOpacity,
        transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
      }}
    >
      {children}
      {curtainX !== null ? (
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 45, overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: t.clay, transform: `translate3d(${curtainX}%, 0, 0)` }} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const renderSceneBody = (scene: Scene, aspect: Aspect, brand?: BrandConfig) => (
  <>
    {scene.type === "title" && <TitleScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "bullets" && <BulletsScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "cta" && <CtaScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "stat" && <StatScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "stats" && <StatsScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "quote" && <QuoteScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "steps" && <StepsScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "compare" && <CompareScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "chart" && <ChartScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "code" && <CodeScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "phone" && <PhoneScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "browser" && <BrowserScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "kinetic" && <KineticScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "assets" && <AssetsScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "spotlight" && <SpotlightScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "prompt" && <PromptScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "alerts" && <AlertsScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "offer" && <OfferScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "roadmap" && <RoadmapScene scene={scene} aspect={aspect} brand={brand} />}
    {scene.type === "voice" && <VoiceScene scene={scene} aspect={aspect} brand={brand} />}
  </>
);

export const Video: React.FC<VideoProps> = ({
  aspect,
  captions,
  music,
  musicSegments,
  brand,
  showOverlay = true,
  showSafeZones = false,
  continuousFlow = true,
  flowOverlap = FLOW_OVERLAP,
  scenes,
}) => {
  const t = resolveTheme(brand);
  const { entries } = computeFlowTimeline(scenes, continuousFlow, flowOverlap);

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg }}>
      <FontStyles />
      {musicSegments?.length ? (
        musicSegments.map((seg, idx) => (
          <Sequence key={`m-${idx}`} from={seg.from} durationInFrames={seg.durationInFrames}>
            <Audio src={staticFile(seg.src)} volume={0.24} loop />
          </Sequence>
        ))
      ) : (
        <BackgroundMusic music={music} />
      )}
      {scenes.map((scene, i) => {
        const slot = entries[i] || { start: 0, overlapIn: 0, overlapOut: 0, inMode: "none", outMode: "none" };
        return (
          <Sequence key={i} from={slot.start} durationInFrames={scene.durationInFrames}>
            <FlowSceneFrame
              aspect={aspect}
              brand={brand}
              durationInFrames={scene.durationInFrames}
              overlapIn={slot.overlapIn}
              overlapOut={slot.overlapOut}
              inMode={slot.inMode}
              outMode={slot.outMode}
            >
              {renderSceneBody(scene, aspect, brand)}
              {scene.transition ? (
                <TransitionWipe variant={scene.transition} inFrames={12} outFrames={12} brand={brand} />
              ) : null}
              <SceneAudio audio={scene.audio} sfx={scene.sfx} />
              {scene.lowerThird ? <LowerThird data={scene.lowerThird} aspect={aspect} brand={brand} /> : null}
              {captions ? <Captions words={scene.words} aspect={aspect} brand={brand} /> : null}
              {scene.commandBar ? <CommandPill command={scene.commandBar} aspect={aspect} brand={brand} /> : null}
              {showOverlay ? <BrandWatermark aspect={aspect} brand={brand} /> : null}
              {showSafeZones ? <SafeZoneGuide aspect={aspect} brand={brand} /> : null}
            </FlowSceneFrame>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
