import type { CalloutPointerVariant } from "./components/CalloutPointers";
import type { RoadmapMilestone } from "./components/RoadmapTrack";
import type { SpeechBubbleItem } from "./components/SpeechBubbles";
import type { ToastItem } from "./components/ToastStack";
import type { TransitionWipeVariant } from "./components/TransitionWipe";
import type { MoMode } from "./components/Mo";
import type { FlowStyle, SnapPreset } from "./motion";

export type { CalloutPointerVariant, FlowStyle, MoMode, RoadmapMilestone, SpeechBubbleItem, ToastItem, TransitionWipeVariant };

export type Aspect = "16:9" | "9:16" | "1:1";

export type Word = { text: string; start: number; end: number };

export type HighlightStyle = "marker" | "underline" | "box" | "pill" | "strike" | "bracket" | "accent";

export type KineticTextPreset =
  | "mask-reveal"
  | "snap-up"
  | "word-pop"
  | "typewriter"
  | "split-slide"
  | "flip-drop";

export type BrowserViewportPreset = "desktop" | "laptop" | "fullhd" | "mobile";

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
  /** seconds, relative to the start of the scene */
  words: Word[];
  /** path inside /public, e.g. generated/scene-0.mp3 */
  audio: string | null;
  durationInFrames: number;
  /** optional path inside /public for transition/accent SFX */
  sfx?: string | null;
  /** optional fast-in/direct-stop motion preset */
  motion?: SnapPreset;
  /** continuous cross-scene camera transition */
  flow?: FlowStyle;
  /** optional geometric scene transition wipe */
  transition?: TransitionWipeVariant;
  /** optional inline highlight style for {{phrase}} markers */
  highlight?: HighlightStyle;
  /** optional kinetic text preset for title */
  textMotion?: KineticTextPreset;
  badge?: string;
  commandBar?: string;
  lowerThird?: LowerThirdConfig;
};

export type TitleScene = Base & {
  type: "title";
  kicker?: string;
  title: string;
  subtitle?: string;
  moMode?: MoMode;
  horizon?: boolean;
};

export type BulletsScene = Base & {
  type: "bullets";
  title: string;
  bullets: string[];
  variant?: "check" | "card";
};

export type CtaScene = Base & {
  type: "cta";
  title: string;
  subtitle?: string;
  button?: string;
  horizon?: boolean;
};

export type StatScene = Base & {
  type: "stat";
  title: string;
  value: string;
  label: string;
  delta?: string;
  caption?: string;
};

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
  progress?: boolean;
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

export type BrowserScene = Base & {
  type: "browser";
  title: string;
  viewport?: BrowserViewportPreset;
  mode?: "single" | "compare-viewports" | "trio";
  url?: string;
  liveUrl?: string;
  screenshot?: string | null;
  chrome?: "standard" | "minimal" | "viewport-only";
  browserTitle?: string;
  browserBullets?: string[];
  browserCta?: string;
};

export type KineticScene = Base & {
  type: "kinetic";
  title: string;
  subtitle?: string;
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

/** Cursor click + Zoom spotlight over BrowserWindow UI or live website. */
export type SpotlightScene = Base & {
  type: "spotlight";
  title: string;
  viewport?: BrowserViewportPreset;
  url?: string;
  liveUrl?: string;
  screenshot?: string | null;
  browserTitle?: string;
  browserBullets?: string[];
  browserCta?: string;
  cursor?: boolean;
  zoom?: boolean;
  zoomScale?: number;
};

/** Animated search / AI prompt bar + optional Before/After SplitWipe comparison. */
export type PromptScene = Base & {
  type: "prompt";
  title: string;
  query: string;
  buttonLabel?: string;
  before?: { title: string; subtitle?: string };
  after?: { title: string; subtitle?: string };
};

/** Floating toast notifications and/or standalone speech bubbles. */
export type AlertsScene = Base & {
  type: "alerts";
  title: string;
  toasts?: ToastItem[];
  bubbles?: SpeechBubbleItem[];
};

/** Flipping metric/price counter + slam stamp seals + star rating trust badge. */
export type OfferScene = Base & {
  type: "offer";
  title: string;
  steps: string[];
  stamps?: string[];
  rating?: {
    score: string;
    label: string;
    stars?: number;
  };
};

/** Milestone roadmap track + optional SVG callout pointer. */
export type RoadmapScene = Base & {
  type: "roadmap";
  title: string;
  milestones: RoadmapMilestone[];
  callout?: CalloutPointerVariant;
  calloutLabel?: string;
};

/** Animated multi-bar audio/voice waveform + optional seal & sound/topic tags. */
export type VoiceScene = Base & {
  type: "voice";
  title: string;
  badgeLabel?: string;
  bars?: number;
  tags?: string[];
};

export type Scene =
  | TitleScene
  | BulletsScene
  | CtaScene
  | StatScene
  | StatsScene
  | QuoteScene
  | StepsScene
  | CompareScene
  | ChartScene
  | CodeScene
  | PhoneScene
  | BrowserScene
  | KineticScene
  | AssetsScene
  | SpotlightScene
  | PromptScene
  | AlertsScene
  | OfferScene
  | RoadmapScene
  | VoiceScene;

export type MusicSegment = {
  from: number;
  durationInFrames: number;
  src: string;
};

export type VideoProps = {
  aspect: Aspect;
  fps: number;
  captions: boolean;
  /** path inside /public, or null for no music */
  music: string | null;
  musicSegments?: MusicSegment[];
  brand?: BrandConfig;
  showOverlay?: boolean;
  showSafeZones?: boolean;
  continuousFlow?: boolean;
  flowOverlap?: number;
  scenes: Scene[];
};
