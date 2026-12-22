import React from "react";
import { Sequence } from "remotion";
import { Captions } from "../mrb-motion/src/components/Captions";
import { TitleScene } from "../mrb-motion/src/scenes/Title";
import { BulletsScene } from "../mrb-motion/src/scenes/Bullets";
import { CtaScene } from "../mrb-motion/src/scenes/Cta";
import { QuoteScene, StatsScene, V2Overlay } from "./ui";
import type { PreviewProps } from "./types";

export const PreviewVideo: React.FC<PreviewProps> = ({ aspect, captions, scenes }) => {
  let from = 0;

  return (
    <>
      {scenes.map((scene, i) => {
        const start = from;
        from += scene.durationInFrames;
        return (
          <Sequence key={i} from={start} durationInFrames={scene.durationInFrames}>
            {scene.type === "title" && <TitleScene scene={scene} aspect={aspect} />}
            {scene.type === "bullets" && <BulletsScene scene={scene} aspect={aspect} />}
            {scene.type === "cta" && <CtaScene scene={scene} aspect={aspect} />}
            {scene.type === "stats" && <StatsScene scene={scene} aspect={aspect} />}
            {scene.type === "quote" && <QuoteScene scene={scene} aspect={aspect} />}
            {captions ? <Captions words={scene.words} aspect={aspect} /> : null}
            <V2Overlay aspect={aspect} index={i} total={scenes.length} label={scene.type} />
          </Sequence>
        );
      })}
    </>
  );
};
