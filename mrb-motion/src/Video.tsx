import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import type { VideoProps } from "./types";
import { TitleScene } from "./scenes/Title";
import { BulletsScene } from "./scenes/Bullets";
import { CtaScene } from "./scenes/Cta";
import { Captions } from "./components/Captions";

export const Video: React.FC<VideoProps> = ({ aspect, captions, music, scenes }) => {
  let from = 0;
  return (
    <>
      {music ? <Audio src={staticFile(music)} volume={0.12} loop /> : null}
      {scenes.map((scene, i) => {
        const start = from;
        from += scene.durationInFrames;
        return (
          <Sequence key={i} from={start} durationInFrames={scene.durationInFrames}>
            {scene.type === "title" && <TitleScene scene={scene} aspect={aspect} />}
            {scene.type === "bullets" && <BulletsScene scene={scene} aspect={aspect} />}
            {scene.type === "cta" && <CtaScene scene={scene} aspect={aspect} />}
            {scene.audio ? <Audio src={staticFile(scene.audio)} /> : null}
            {captions ? <Captions words={scene.words} aspect={aspect} /> : null}
          </Sequence>
        );
      })}
    </>
  );
};
