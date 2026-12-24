import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { BackgroundMusic, SceneAudio } from "./components/AudioLayer";
import { CaptionsV2, CommandPill, LowerThird, SafeZoneGuide, V2Overlay } from "./components/VideoElements";
import { AssetsScene } from "./scenes/Assets";
import { ChartScene } from "./scenes/Chart";
import { CodeScene } from "./scenes/Code";
import { CompareScene } from "./scenes/Compare";
import { BulletsSceneV2, CtaSceneV2, TitleSceneV2 } from "./scenes/CoreV2";
import { PhoneScene } from "./scenes/Phone";
import { QuoteScene } from "./scenes/Quote";
import { StatScene, StatsScene } from "./scenes/Stat";
import { StepsScene } from "./scenes/Steps";
import { resolveTheme } from "./theme";
import type { PreviewProps } from "./types";

export const PreviewVideo: React.FC<PreviewProps> = ({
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
            <Audio src={staticFile(seg.src)} volume={0.16} loop />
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
            {scene.type === "title" && <TitleSceneV2 scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "bullets" && <BulletsSceneV2 scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "cta" && <CtaSceneV2 scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "stat" && <StatScene scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "stats" && <StatsScene scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "quote" && <QuoteScene scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "steps" && <StepsScene scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "compare" && <CompareScene scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "chart" && <ChartScene scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "code" && <CodeScene scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "phone" && <PhoneScene scene={scene} aspect={aspect} brand={brand} />}
            {scene.type === "assets" && <AssetsScene scene={scene} aspect={aspect} brand={brand} />}

            <SceneAudio audio={scene.audio} sfx={scene.sfx} />
            {scene.lowerThird ? <LowerThird data={scene.lowerThird} aspect={aspect} brand={brand} /> : null}
            {captions ? <CaptionsV2 words={scene.words} aspect={aspect} brand={brand} /> : null}
            {scene.commandBar ? <CommandPill command={scene.commandBar} aspect={aspect} brand={brand} /> : null}
            {showOverlay ? <V2Overlay aspect={aspect} brand={brand} badge={scene.badge} /> : null}
            {showSafeZones ? <SafeZoneGuide aspect={aspect} brand={brand} /> : null}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
