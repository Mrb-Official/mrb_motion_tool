import React from "react";
import { Composition } from "remotion";
import defaultBrand from "../brand.json";
import { Video } from "./Video";
import { sizes } from "./theme";
import type { Aspect, BrandConfig, MusicSegment, Scene, VideoProps } from "./types";

const base = (durationInFrames: number) => ({
  words: [],
  audio: null,
  durationInFrames,
});

const defaultProps: VideoProps = {
  aspect: "16:9",
  fps: 30,
  captions: true,
  music: null,
  brand: defaultBrand as BrandConfig,
  showOverlay: true,
  showSafeZones: false,
  scenes: [
    {
      ...base(120),
      type: "title",
      title: "Type one line. Get a video.",
    },
  ],
};

const v3ShowcaseScenes: Scene[] = [
  {
    ...base(120),
    type: "spotlight",
    title: "Cursor Click & Zoom Spotlight",
    viewport: "desktop",
    url: "https://mrb.motion",
    browserTitle: "Type one line. {{Ship everywhere.}}",
    browserBullets: ["16:9 YouTube", "9:16 Reels", "1:1 Feed"],
    browserCta: "Generate Video",
    highlight: "marker",
    sfx: "assets/sfx/tap-pop.wav",
  },
  {
    ...base(120),
    type: "prompt",
    title: "Search Input & Before/After Wipe",
    transition: "slash",
    query: "/video launch product demo",
    buttonLabel: "Create",
    before: { title: "BEFORE: Raw Text", subtitle: "Plain script with zero motion" },
    after: { title: "AFTER: Finished Video", subtitle: "Voice + Captions + MP4" },
    sfx: "assets/sfx/key-tap.wav",
  },
  {
    ...base(110),
    type: "alerts",
    title: "Toast Alerts & Speech Bubbles",
    toasts: [
      { title: "Payment received", tag: "+₹24,000", kind: "money" },
      { title: "100K Views hit", tag: "VIRAL", kind: "info" },
      { title: "Video build ready", tag: "DONE", kind: "success" },
    ],
    bubbles: [
      { speaker: "user", side: "right", text: "Need 3 reels today!" },
      { speaker: "mo", side: "left", text: "All 3 formats ready!" },
    ],
    sfx: "assets/sfx/ping.wav",
  },
  {
    ...base(110),
    type: "offer",
    title: "Flip Counter, Stars & Stamps",
    steps: ["₹4,999", "₹1,999", "₹999"],
    stamps: ["SAVE 80%", "APPROVED"],
    rating: { score: "4.9", label: "Verified Creators", stars: 5 },
    sfx: "assets/sfx/thud.wav",
  },
  {
    ...base(115),
    type: "roadmap",
    title: "Milestone Line & Callout Arrows",
    transition: "shutters",
    milestones: [
      { tag: "Q1", title: "Core V1" },
      { tag: "Q2", title: "Templates" },
      { tag: "Q3", title: "Brand Kits" },
      { tag: "Q4", title: "Scale Fast" },
    ],
    callout: "curved-arrow",
    calloutLabel: "Next Launch!",
    sfx: "assets/sfx/whoosh.wav",
  },
  {
    ...base(115),
    type: "voice",
    title: "Voice Wave & New SFX Pack",
    transition: "iris",
    badgeLabel: "LIVE AUDIO PACK",
    tags: ["key-tap", "shutter", "thud", "ping"],
    sfx: "assets/sfx/shutter.wav",
  },
];

const v3MusicSegments: MusicSegment[] = [
  { from: 0, durationInFrames: 350, src: "assets/music/ambient-tech.mp3" },
  { from: 350, durationInFrames: 340, src: "assets/music/hype-bass.mp3" },
];

const galleryScenes: Record<string, Scene> = {
  Stat: {
    ...base(90),
    type: "stat",
    title: "Built for speed",
    value: "10,000+",
    label: "videos automated",
    delta: "3.4x",
  },
  Steps: {
    ...base(90),
    type: "steps",
    title: "Three simple steps",
    steps: [{ title: "Type one line" }, { title: "Auto voice" }, { title: "Export everywhere" }],
  },
  Compare: {
    ...base(90),
    type: "compare",
    title: "Manual vs MRB Motion",
    left: { label: "Manual", points: ["4 hrs per edit", "Manual resizing", "Slow captions"] },
    right: { label: "MRB Motion", highlight: true, points: ["1 command", "All 3 formats", "Instant captions"] },
  },
  Chart: {
    ...base(90),
    type: "chart",
    title: "Minutes per video",
    unit: "m",
    bars: [
      { label: "Timeline", value: 180 },
      { label: "Templates", value: 75 },
      { label: "AI Edit", value: 42 },
      { label: "MRB", value: 4, highlight: true },
    ],
  },
  Code: {
    ...base(90),
    type: "code",
    title: "One command",
    mode: "terminal",
    highlightLine: 1,
    lines: [
      { text: "> /video launch --all", kind: "prompt" },
      { text: "16:9 + 9:16 + 1:1", kind: "ok" },
      { text: "Upload pack ready", kind: "ok" },
    ],
  },
  "Phone-Realistic": {
    ...base(105),
    type: "phone",
    title: "Realistic Phone UI",
    highlights: ["Reels & Shorts", "Hindi & Hinglish", "Ready to post"],
    phone: {
      frameStyle: "realistic",
      variant: "reel",
      handle: "@mrb.motion",
      screenTitle: "Stop editing by hand",
      captionLine: "One line video",
      ctaLabel: "Export MP4",
    },
  },
  "Phone-PlayStore": {
    ...base(105),
    type: "phone",
    title: "Play Store Style",
    highlights: ["No phone body", "Big motion tiles", "Mo mascot"],
    phone: {
      frameStyle: "playstore",
      variant: "reel",
      screenTitle: "3 formats in 1 click",
      captionLine: "One line three formats",
      floatingTag: "NO PHONE BODY",
      mascotTip: "So clean!",
      metricValue: "100%",
      metricLabel: "READY",
      progressPct: 86,
      ctaLabel: "Generate Video",
    },
  },
  Quote: {
    ...base(90),
    type: "quote",
    title: "Quote",
    quote: "Motion makes the message obvious.",
    by: "Mo",
  },
  Stats: {
    ...base(90),
    type: "stats",
    title: "At a glance",
    items: [
      { value: "20", label: "scene types" },
      { value: "3", label: "formats" },
      { value: "100%", label: "on-brand" },
    ],
  },
  Browser: {
    ...base(120),
    type: "browser",
    title: "Desktop Viewport (1440×900)",
    viewport: "desktop",
    url: "https://mrb.motion",
    motion: "whip-up",
    highlight: "marker",
    browserTitle: "Any website inside a {{real viewport}}",
    browserBullets: ["1440×900 native", "Fast stop motion", "Clean white UI"],
  },
  Kinetic: {
    ...base(105),
    type: "kinetic",
    title: "Ship {{faster}} with {{motion}}",
    textMotion: "mask-reveal",
    highlight: "marker",
  },
  Assets: {
    ...base(105),
    type: "assets",
    title: "Stickers & Logos",
    motion: "punch-scale",
    items: [
      { label: "mo-celebrate", image: "assets/stickers/mo-celebrate.svg" },
      { label: "mo-idea", image: "assets/stickers/mo-idea.svg" },
      { label: "mo-rocket", image: "assets/stickers/mo-rocket.svg" },
    ],
  },
  Spotlight: v3ShowcaseScenes[0],
  Prompt: v3ShowcaseScenes[1],
  Alerts: v3ShowcaseScenes[2],
  Offer: v3ShowcaseScenes[3],
  Roadmap: v3ShowcaseScenes[4],
  Voice: v3ShowcaseScenes[5],
};

const metaFromProps = ({ props }: { props: Record<string, unknown> }) => {
  const p = props as unknown as VideoProps;
  const s = sizes(p.aspect);
  const total = p.scenes.reduce((a, sc) => a + sc.durationInFrames, 0);
  return {
    width: s.width,
    height: s.height,
    fps: p.fps,
    durationInFrames: Math.max(30, total),
  };
};

const singleProps = (scene: Scene): VideoProps => ({
  aspect: "16:9",
  fps: 30,
  captions: false,
  music: null,
  brand: defaultBrand as BrandConfig,
  showOverlay: true,
  showSafeZones: false,
  scenes: [scene],
});

const showcaseProps = (aspect: Aspect): VideoProps => ({
  aspect,
  fps: 30,
  captions: false,
  music: null,
  musicSegments: v3MusicSegments,
  brand: defaultBrand as BrandConfig,
  showOverlay: true,
  showSafeZones: false,
  scenes: v3ShowcaseScenes,
});

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Video"
      component={Video}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={120}
      defaultProps={defaultProps}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Showcase-V3"
      component={Video}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={690}
      defaultProps={showcaseProps("16:9")}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Showcase-V3-Reel"
      component={Video}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={690}
      defaultProps={showcaseProps("9:16")}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Showcase-V3-Square"
      component={Video}
      width={1080}
      height={1080}
      fps={30}
      durationInFrames={690}
      defaultProps={showcaseProps("1:1")}
      calculateMetadata={metaFromProps}
    />
    {Object.entries(galleryScenes).map(([name, scene]) => (
      <Composition
        key={name}
        id={`Gallery-${name}`}
        component={Video}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={scene.durationInFrames}
        defaultProps={singleProps(scene)}
        calculateMetadata={metaFromProps}
      />
    ))}
  </>
);
