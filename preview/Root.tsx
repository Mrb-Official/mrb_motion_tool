import React from "react";
import { Composition } from "remotion";
import defaultBrand from "./brand.json";
import acmeBrand from "./brands/acme-studio.json";
import { PreviewVideo } from "./PreviewVideo";
import { sizes } from "./theme";
import type { BrandConfig, PreviewProps, PreviewScene } from "./types";

const timedWords = (text: string, durationSec: number) => {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const step = Math.max(0.25, (durationSec - 0.3) / tokens.length);
  return tokens.map((word, idx) => ({
    text: word,
    start: +(0.15 + idx * step).toFixed(2),
    end: +(0.15 + (idx + 1) * step).toFixed(2),
  }));
};

const base = (durationInFrames: number, speech = "") => ({
  words: speech ? timedWords(speech, durationInFrames / 30) : [],
  audio: null,
  durationInFrames,
});

/** Pure motion-graphics showcase: ONLY big punchy titles + minimal meaningful copy (zero small clutter). */
const fullShowcaseScenes: PreviewScene[] = [
  {
    ...base(90),
    type: "title",
    title: "One line. Every format.",
  },
  {
    ...base(90),
    type: "stat",
    title: "Built for speed",
    value: "10,000+",
    label: "videos automated",
    delta: "3.4x",
    sfx: "assets/sfx/pop.wav",
  },
  {
    ...base(90),
    type: "steps",
    title: "Three simple steps",
    steps: [
      { title: "Type one line" },
      { title: "Auto voice" },
      { title: "Export everywhere" },
    ],
  },
  {
    ...base(90),
    type: "compare",
    title: "Manual vs MRB Motion",
    left: {
      label: "Manual",
      points: ["4 hrs per edit", "Manual resizing", "Slow captions"],
    },
    right: {
      label: "MRB Motion",
      highlight: true,
      points: ["1 command", "All 3 formats", "Instant captions"],
    },
  },
  {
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
  {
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
  {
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
  {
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
  {
    ...base(90),
    type: "quote",
    title: "Quote",
    quote: "Motion makes the message obvious.",
    by: "Mo",
  },
  {
    ...base(90),
    type: "stats",
    title: "At a glance",
    items: [
      { value: "9", label: "templates" },
      { value: "3", label: "formats" },
      { value: "100%", label: "on-brand" },
    ],
  },
  {
    ...base(90),
    type: "bullets",
    title: "All in one box",
    bullets: ["Brand kit", "Batch & URL mode", "Upload pack"],
  },
  {
    ...base(90),
    type: "cta",
    title: "Ready to ship?",
    button: "Make a video",
    sfx: "assets/sfx/chime.wav",
  },
];

const defaultProps: PreviewProps = {
  aspect: "16:9",
  fps: 30,
  captions: false,
  music: "assets/music/warm-pad.mp3",
  brand: defaultBrand as BrandConfig,
  showOverlay: true,
  showSafeZones: false,
  scenes: fullShowcaseScenes,
};

const verticalProps: PreviewProps = {
  ...defaultProps,
  aspect: "9:16",
  captions: false,
  showSafeZones: false,
  scenes: [
    fullShowcaseScenes[0],
    fullShowcaseScenes[6],
    fullShowcaseScenes[7],
    {
      ...base(105),
      type: "phone",
      title: "Chat to Video",
      phone: {
        frameStyle: "realistic",
        variant: "chat",
        headerTitle: "Mo",
        screenTitle: "Chat to Video",
        messages: [
          { from: "user", text: "/reel 3 hooks" },
          { from: "mo", text: "Done!", attachment: { title: "reel.mp4", meta: "" } },
        ],
      },
    },
    fullShowcaseScenes[11],
  ],
};

const squareProps: PreviewProps = {
  ...defaultProps,
  aspect: "1:1",
  scenes: [
    fullShowcaseScenes[1],
    fullShowcaseScenes[3],
    fullShowcaseScenes[4],
    fullShowcaseScenes[7],
    fullShowcaseScenes[11],
  ],
};

const clientBrandProps: PreviewProps = {
  ...defaultProps,
  brand: acmeBrand as BrandConfig,
  scenes: [
    {
      ...base(90),
      type: "stat",
      title: "Acme Velocity",
      value: "420%",
      label: "faster turnaround",
      delta: "4x",
    },
    {
      ...base(90),
      type: "phone",
      title: "Client Brand Sync",
      highlights: ["1 brand.json", "Zero recoloring", "Ready to post"],
      phone: {
        frameStyle: "playstore",
        variant: "app",
        screenTitle: "Client pack passed",
        floatingTag: "ACME KIT",
        mascotTip: "Approved!",
        metricValue: "100%",
        metricLabel: "SYNCED",
        checklist: ["Colors applied", "Logo synced", "Upload pack ready"],
      },
    },
    fullShowcaseScenes[8],
  ],
};

const hindiProps: PreviewProps = {
  ...defaultProps,
  aspect: "9:16",
  captions: true,
  scenes: [
    {
      ...base(90, "एक लाइन पूरा वीडियो"),
      type: "title",
      title: "एक लाइन में पूरा वीडियो",
    },
    {
      ...base(95, "तीन आसान स्टेप्स में तैयार"),
      type: "steps",
      title: "3 आसान कदम",
      steps: [{ title: "लिखें" }, { title: "बनाएँ" }, { title: "पोस्ट करें" }],
    },
    {
      ...base(100),
      type: "phone",
      title: "फ़ोन पर साफ़",
      phone: {
        frameStyle: "playstore",
        variant: "reel",
        screenTitle: "3 मिनट में रील",
        captionLine: "एक लाइन से रील",
        floatingTag: "HINDI REEL",
        mascotTip: "तैयार है!",
        metricValue: "28k",
        metricLabel: "VIEWS",
        ctaLabel: "शेयर करें",
      },
    },
  ],
};

const metaFromProps = ({ props }: { props: Record<string, unknown> }) => {
  const p = props as unknown as PreviewProps;
  const s = sizes(p.aspect);
  return {
    width: s.width,
    height: s.height,
    fps: p.fps,
    durationInFrames: Math.max(30, p.scenes.reduce((sum, scene) => sum + scene.durationInFrames, 0)),
  };
};

const singleTemplateProps = (scene: PreviewScene): PreviewProps => ({
  aspect: "16:9",
  fps: 30,
  captions: false,
  music: null,
  brand: defaultBrand as BrandConfig,
  showOverlay: true,
  showSafeZones: false,
  scenes: [scene],
});

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Preview"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={1110}
      defaultProps={defaultProps}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="PreviewVertical"
      component={PreviewVideo}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={495}
      defaultProps={verticalProps}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="PreviewSquare"
      component={PreviewVideo}
      width={1080}
      height={1080}
      fps={30}
      durationInFrames={465}
      defaultProps={squareProps}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="PreviewClientBrand"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={270}
      defaultProps={clientBrandProps}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="PreviewHindi"
      component={PreviewVideo}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={285}
      defaultProps={hindiProps}
      calculateMetadata={metaFromProps}
    />

    <Composition
      id="Template-Stat"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(fullShowcaseScenes[1])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Steps"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(fullShowcaseScenes[2])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Compare"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(fullShowcaseScenes[3])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Chart"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(fullShowcaseScenes[4])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Code"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(fullShowcaseScenes[5])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Phone"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={105}
      defaultProps={singleTemplateProps(fullShowcaseScenes[6])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Phone-PlayStore"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={105}
      defaultProps={singleTemplateProps(fullShowcaseScenes[7])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Quote"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(fullShowcaseScenes[8])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Stats"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(fullShowcaseScenes[9])}
      calculateMetadata={metaFromProps}
    />
  </>
);
