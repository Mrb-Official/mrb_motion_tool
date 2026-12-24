import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { BackgroundMusic, SceneAudio } from "./components/AudioLayer";
import { Captions } from "./components/Captions";
import { TransitionWipe } from "./components/TransitionWipe";
import { BrandWatermark, CommandPill, LowerThird, SafeZoneGuide } from "./components/VideoElements";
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
import { resolveTheme } from "./theme";
import type { VideoProps } from "./types";

export const Video: React.FC<VideoProps> = ({
  aspect,
  captions,
  music,
  musicSegments,
  brand,
  showOverlay = true,
  showSafeZones = false,
  scenes,
}) => {
  const t = resolveTheme(brand);
  let from = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg }}>
      {musicSegments?.length ? (
        musicSegments.map((seg, idx) => (
          <Sequence key={`m-${idx}`} from={seg.from} durationInFrames={seg.durationInFrames}>
            <Audio src={staticFile(seg.src)} volume={0.14} loop />
          </Sequence>
        ))
      ) : (
        <BackgroundMusic music={music} />
      )}
      {scenes.map((scene, i) => {
        const start = from;
        from += scene.durationInFrames;
        return (
          <Sequence key={i} from={start} durationInFrames={scene.durationInFrames}>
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

            {scene.transition ? (
              <TransitionWipe variant={scene.transition} inFrames={12} outFrames={12} brand={brand} />
            ) : null}
            <SceneAudio audio={scene.audio} sfx={scene.sfx} />
            {scene.lowerThird ? <LowerThird data={scene.lowerThird} aspect={aspect} brand={brand} /> : null}
            {captions ? <Captions words={scene.words} aspect={aspect} brand={brand} /> : null}
            {scene.commandBar ? <CommandPill command={scene.commandBar} aspect={aspect} brand={brand} /> : null}
            {showOverlay ? <BrandWatermark aspect={aspect} brand={brand} /> : null}
            {showSafeZones ? <SafeZoneGuide aspect={aspect} brand={brand} /> : null}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
