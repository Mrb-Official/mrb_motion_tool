import React from "react";
import { Audio, staticFile } from "remotion";

export const BackgroundMusic: React.FC<{ music: string | null }> = ({ music }) =>
  music ? <Audio src={staticFile(music)} volume={0.24} loop /> : null;

export const SceneAudio: React.FC<{ audio: string | null; sfx?: string | null }> = ({ audio, sfx }) => (
  <>
    {audio ? <Audio src={staticFile(audio)} volume={1.0} /> : null}
    {sfx ? <Audio src={staticFile(sfx)} volume={0.55} /> : null}
  </>
);
