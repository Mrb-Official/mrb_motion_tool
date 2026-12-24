import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { BackgroundMusic, SceneAudio } from "./components/AudioLayer";
import { Captions } from "./components/Captions";
import { BrandWatermark, CommandPill, LowerThird, SafeZoneGuide } from "./components/VideoElements";
import { AssetsScene } from "./scenes/Assets";
import { BrowserScene } from "./scenes/Browser";
import { BulletsScene } from "./scenes/Bullets";
import { ChartScene } from "./scenes/Chart";
import { CodeScene } from "./scenes/Code";
import { CompareScene } from "./scenes/Compare";
import { CtaScene } from "./scenes/Cta";
import { KineticScene } from "./scenes/Kinetic";
import { PhoneScene } from "./scenes/Phone";
import { QuoteScene } from "./scenes/Quote";
import { StatScene, StatsScene } from "./scenes/Stat";
import { StepsScene } from "./scenes/Steps";
import { TitleScene } from "./scenes/Title";
import { resolveTheme } from "./theme";
import type { VideoProps } from "./types";

export const Video: React.FC<VideoProps> = ({
  aspect,
  captions,
  music,
  brand,
  showOverlay = true,
  showSafeZones = false,
  scenes,
}) => {
  const t = resolveTheme(brand);
  let from = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: t.bg }}>
      <BackgroundMusic music={music} />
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
