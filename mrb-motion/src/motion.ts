import { useCurrentFrame, useVideoConfig } from "remotion";

export type SnapPreset =
  | "whip-up"
  | "whip-left"
  | "whip-right"
  | "punch-scale"
  | "shutter-wipe"
  | "drop-slam";

export type FlowStyle = "auto" | "curtain" | "whip-left" | "whip-right" | "crane-up" | "zoom-morph" | "none";

export const FLOW_OVERLAP = 14;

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

/** Smooth high-velocity whip curve for continuous camera pans and match-cuts. */
export const expoInOut = (t: number): number => {
  const x = clamp01(t);
  if (x === 0) return 0;
  if (x === 1) return 1;
  return x < 0.5 ? Math.pow(2, 16 * x - 8) / 2 : (2 - Math.pow(2, -16 * x + 8)) / 2;
};

/** Fast exponential ease-out for fluid continuous scaling/zooming. */
export const expoOut = (t: number): number => {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
};

/** Crisp snappy overshoot curve for playful UI & mascot pops. */
export const backOut = (t: number, overshoot = 1.45): number => {
  const x = clamp01(t) - 1;
  return 1 + (overshoot + 1) * x * x * x + overshoot * x * x;
};

/** Damped micro camera shake offset (in px) on sub-bass impact frames. */
export const impactShake = (frame: number, hitFrame: number, strength = 9, decayFrames = 11): { x: number; y: number } => {
  const dt = frame - hitFrame;
  if (dt < 0 || dt > decayFrames) return { x: 0, y: 0 };
  const amp = strength * Math.exp(-dt * 0.34);
  return {
    x: Math.sin(dt * 2.9) * amp,
    y: Math.cos(dt * 3.7) * amp * 0.75,
  };
};

const AUTO_FLOW_CYCLE: Exclude<FlowStyle, "auto" | "none">[] = [
  "curtain",
  "whip-left",
  "crane-up",
  "zoom-morph",
];

/** Compute overlapping continuous-flow timeline offsets across multi-scene sequences. */
export function computeFlowTimeline(
  scenes: { durationInFrames: number; flow?: FlowStyle }[],
  continuousFlow = true,
  defaultOverlap = FLOW_OVERLAP
): {
  entries: {
    start: number;
    overlapIn: number;
    overlapOut: number;
    outMode: Exclude<FlowStyle, "auto">;
    inMode: Exclude<FlowStyle, "auto">;
  }[];
  totalFrames: number;
} {
  if (!scenes.length) return { entries: [], totalFrames: 30 };
  const overlapBetween = (idx: number) => {
    if (!continuousFlow || idx >= scenes.length - 1) return 0;
    if (scenes[idx].flow === "none" || scenes[idx + 1].flow === "none") return 0;
    const minLen = Math.min(scenes[idx].durationInFrames, scenes[idx + 1].durationInFrames);
    return Math.min(defaultOverlap, Math.floor(minLen * 0.22));
  };

  const resolveMode = (idx: number): Exclude<FlowStyle, "auto"> => {
    const chosen = scenes[idx]?.flow;
    if (!continuousFlow || chosen === "none") return "none";
    if (!chosen || chosen === "auto") return AUTO_FLOW_CYCLE[idx % AUTO_FLOW_CYCLE.length];
    return chosen;
  };

  const entries: {
    start: number;
    overlapIn: number;
    overlapOut: number;
    outMode: Exclude<FlowStyle, "auto">;
    inMode: Exclude<FlowStyle, "auto">;
  }[] = [];

  let cursor = 0;
  let endMax = 0;

  for (let i = 0; i < scenes.length; i++) {
    const overlapIn = i > 0 ? overlapBetween(i - 1) : 0;
    const overlapOut = overlapBetween(i);
    const start = Math.max(0, cursor - overlapIn);
    const inMode = i > 0 ? resolveMode(i - 1) : "none";
    const outMode = i < scenes.length - 1 ? resolveMode(i) : "none";
    entries.push({ start, overlapIn, overlapOut, inMode, outMode });
    cursor = start + scenes[i].durationInFrames;
    endMax = Math.max(endMax, cursor);
  }

  return { entries, totalFrames: Math.max(30, endMax) };
}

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
