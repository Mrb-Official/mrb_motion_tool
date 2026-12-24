import { useCurrentFrame, useVideoConfig } from "remotion";

export type SnapPreset =
  | "whip-up"
  | "whip-left"
  | "whip-right"
  | "punch-scale"
  | "shutter-wipe"
  | "drop-slam";

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Fast arrival -> direct dead stop (zero ease-in-out wobble). */
export const snapOut = (t: number): number => {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 5);
};

/** Dead-still hold -> sudden fast exit. */
export const snapIn = (t: number): number => {
  const x = clamp01(t);
  return Math.pow(x, 4);
};

export type SnapState = {
  enter: number;
  exit: number;
  frame: number;
  durationInFrames: number;
};

/** Compute fast-in / direct-stop / fast-out progress values inside a Sequence. */
export function useSnapInOut(opts?: {
  delay?: number;
  enterFrames?: number;
  exitFrames?: number;
  durationInFrames?: number;
  disableExit?: boolean;
}): SnapState {
  const frame = useCurrentFrame();
  const cfg = useVideoConfig();
  const duration = opts?.durationInFrames ?? cfg.durationInFrames;
  const delay = opts?.delay ?? 0;
  const enterFrames = Math.max(1, opts?.enterFrames ?? 12);
  const exitFrames = Math.max(1, opts?.exitFrames ?? 10);

  const enter = snapOut((frame - delay) / enterFrames);
  const exitStart = Math.max(delay + enterFrames, duration - exitFrames);
  const exit = opts?.disableExit ? 0 : snapIn((frame - exitStart) / exitFrames);

  return { enter, exit, frame, durationInFrames: duration };
}
