import type { VideoProps, Scene as BaseScene, Word } from "../mrb-motion/src/types";

type Base = { words: Word[]; audio: string | null; durationInFrames: number };

export type StatsScene = Base & {
  type: "stats";
  title: string;
  items: { value: string; label: string }[];
};

export type QuoteScene = Base & {
  type: "quote";
  title: string;
  quote: string;
  by?: string;
};

export type PreviewScene = BaseScene | StatsScene | QuoteScene;

export type PreviewProps = Omit<VideoProps, "scenes"> & { scenes: PreviewScene[] };
