export type Word = { text: string; start: number; end: number };

type Base = {
  /** seconds, relative to the start of the scene */
  words: Word[];
  /** path inside /public, e.g. generated/scene-0.mp3 */
  audio: string | null;
  durationInFrames: number;
};

export type TitleScene = Base & {
  type: "title";
  kicker?: string;
  title: string;
  subtitle?: string;
};

export type BulletsScene = Base & {
  type: "bullets";
  title: string;
  bullets: string[];
};

export type CtaScene = Base & {
  type: "cta";
  title: string;
  subtitle?: string;
  button?: string;
};

export type Scene = TitleScene | BulletsScene | CtaScene;

export type VideoProps = {
  aspect: "16:9" | "9:16";
  fps: number;
  captions: boolean;
  /** path inside /public, or null for no music */
  music: string | null;
  scenes: Scene[];
};
