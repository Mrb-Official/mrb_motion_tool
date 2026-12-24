import type { VideoProps, Scene as BaseScene, Word } from "../mrb-motion/src/types";

export type Aspect = "16:9" | "9:16" | "1:1";

export type BrandColors = {
  bg?: string;
  panel?: string;
  line?: string;
  text?: string;
  muted?: string;
  clay?: string;
  clayDark?: string;
  amber?: string;
  violet?: string;
  charcoal?: string;
};

export type BrandConfig = {
  name: string;
  shortName?: string;
  tagline?: string;
  badge?: string;
  logo?: string | null;
  watermark?: boolean;
  colors?: BrandColors;
  fonts?: {
    display?: string;
    body?: string;
  };
};

export type LowerThirdConfig = {
  title: string;
  subtitle?: string;
};

type Base = {
  words: Word[];
  audio: string | null;
  durationInFrames: number;
  sfx?: string | null;
  badge?: string;
  commandBar?: string;
  lowerThird?: LowerThirdConfig;
};

export type PreviewBaseScene = BaseScene & Partial<Pick<Base, "sfx" | "badge" | "commandBar" | "lowerThird">>;

/** Hero big-number callout scene (README Section 7: `stat`). */
export type StatScene = Base & {
  type: "stat";
  title: string;
  value: string;
  label: string;
  delta?: string;
  caption?: string;
};

/** Multi-card stat grid scene. */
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

export type StepsScene = Base & {
  type: "steps";
  title: string;
  subtitle?: string;
  steps: { title: string; detail?: string }[];
};

export type CompareColumn = {
  label: string;
  badge?: string;
  points: string[];
  highlight?: boolean;
};

export type CompareScene = Base & {
  type: "compare";
  title: string;
  subtitle?: string;
  left: CompareColumn;
  right: CompareColumn;
};

export type ChartBar = {
  label: string;
  value: number;
  displayValue?: string;
  highlight?: boolean;
};

export type ChartScene = Base & {
  type: "chart";
  title: string;
  subtitle?: string;
  unit?: string;
  layout?: "vertical" | "horizontal";
  bars: ChartBar[];
  note?: string;
};

export type CodeLine = {
  text: string;
  kind?: "prompt" | "ok" | "dim" | "comment" | "code";
};

export type CodeScene = Base & {
  type: "code";
  title: string;
  subtitle?: string;
  filename?: string;
  mode?: "terminal" | "code";
  lines: CodeLine[];
  highlightLine?: number;
  output?: string;
};

export type PhoneMessage = {
  from: "user" | "mo";
  text: string;
  attachment?: {
    title: string;
    meta: string;
  };
};

export type PhoneUiConfig = {
  frameStyle?: "realistic" | "playstore";
  variant?: "reel" | "chat" | "app";
  handle?: string;
  headerTitle?: string;
  screenKicker?: string;
  screenTitle: string;
  screenSubtitle?: string;
  captionLine?: string;
  metricValue?: string;
  metricLabel?: string;
  ctaLabel?: string;
  floatingTag?: string;
  mascotTip?: string;
  progressPct?: number;
  messages?: PhoneMessage[];
  checklist?: string[];
};

export type PhoneScene = Base & {
  type: "phone";
  kicker?: string;
  title: string;
  subtitle?: string;
  highlights?: string[];
  phone: PhoneUiConfig;
};

export type AssetCard = {
  label: string;
  image: string;
  accent?: string;
};

export type AssetsScene = Base & {
  type: "assets";
  title: string;
  items: AssetCard[];
};

export type PreviewScene =
  | PreviewBaseScene
  | StatScene
  | StatsScene
  | QuoteScene
  | StepsScene
  | CompareScene
  | ChartScene
  | CodeScene
  | PhoneScene
  | AssetsScene;

export type MusicSegment = {
  from: number;
  durationInFrames: number;
  src: string;
};

export type PreviewProps = Omit<VideoProps, "aspect" | "scenes"> & {
  aspect: Aspect;
  brand?: BrandConfig;
  showOverlay?: boolean;
  showSafeZones?: boolean;
  musicSegments?: MusicSegment[];
  scenes: PreviewScene[];
};
