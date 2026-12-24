import React from "react";
import { Composition } from "remotion";
import defaultBrand from "./brand.json";
import novaBrand from "./brands/nova-labs.json";
import { PreviewVideo } from "./PreviewVideo";
import { sizes } from "./theme";
import type { BrandConfig, MusicSegment, PreviewProps, PreviewScene } from "./types";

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

/** Unified Preview Video: showcases EVERY newly created visual & audio asset in one video. */
const allAssetsShowcaseScenes: PreviewScene[] = [
  {
    ...base(90),
    type: "title",
    title: "New Assets Showcase",
    sfx: "assets/sfx/whoosh.wav",
  },
  {
    ...base(105),
    type: "assets",
    title: "Fresh Mo Stickers",
    sfx: "assets/sfx/tap-pop.wav",
    items: [
      { label: "mo-celebrate", image: "assets/stickers/mo-celebrate.svg" },
      { label: "mo-idea", image: "assets/stickers/mo-idea.svg" },
      { label: "mo-rocket", image: "assets/stickers/mo-rocket.svg" },
    ],
  },
  {
    ...base(105),
    type: "assets",
    title: "Brand & UI Marks",
    sfx: "assets/sfx/tap-pop.wav",
    items: [
      { label: "mrb-lockup", image: "assets/brand/mrb-lockup.svg" },
      { label: "nova-brand", image: "assets/brand/nova-brand.svg" },
      { label: "play-badge", image: "assets/stickers/play-badge.svg" },
      { label: "waveform", image: "assets/stickers/waveform.svg" },
    ],
  },
  {
    ...base(90),
    type: "stat",
    title: "New Asset Drop",
    value: "12",
    label: "fresh visual & audio assets",
    delta: "V2",
    sfx: "assets/sfx/tap-pop.wav",
  },
  {
    ...base(90),
    type: "steps",
    title: "Asset Workflow",
    sfx: "assets/sfx/whoosh.wav",
    steps: [
      { title: "Add SVG or audio" },
      { title: "Pick brand kit" },
      { title: "Render all sizes" },
    ],
  },
  {
    ...base(105),
    type: "phone",
    title: "Realistic Phone UI",
    sfx: "assets/sfx/tap-pop.wav",
    highlights: ["Reels & Shorts", "Crisp typography", "Ready to post"],
    phone: {
      frameStyle: "realistic",
      variant: "reel",
      handle: "@mrb.motion",
      screenTitle: "New assets look sharp",
      captionLine: "Twelve fresh assets live",
      ctaLabel: "Export MP4",
    },
  },
  {
    ...base(105),
    type: "phone",
    title: "Play Store Style",
    sfx: "assets/sfx/tap-pop.wav",
    highlights: ["No phone body", "Tactile 3D tiles", "Mo mascot"],
    phone: {
      frameStyle: "playstore",
      variant: "reel",
      screenTitle: "All formats in 1 click",
      captionLine: "Plain white clean motion",
      floatingTag: "NEW PACK",
      mascotTip: "Brand new!",
      metricValue: "12",
      metricLabel: "ASSETS",
      progressPct: 92,
      ctaLabel: "Preview Now",
    },
  },
  {
    ...base(105),
    type: "assets",
    title: "New Music & SFX",
    sfx: "assets/sfx/whoosh.wav",
    items: [
      { label: "lofi-groove", image: "assets/stickers/waveform.svg" },
      { label: "upbeat-pulse", image: "assets/stickers/play-badge.svg" },
      { label: "3 fresh SFX", image: "assets/stickers/mo-celebrate.svg" },
    ],
  },
  {
    ...base(90),
    type: "compare",
    title: "Old vs New Assets",
    sfx: "assets/sfx/tap-pop.wav",
    left: {
      label: "Before",
      points: ["1 music pad", "2 basic SFX", "1 logo badge"],
    },
    right: {
      label: "New Pack",
      highlight: true,
      points: ["2 music moods", "3 crisp SFX", "7 custom SVGs"],
    },
  },
  {
    ...base(90),
    type: "chart",
    title: "New Asset Breakdown",
    bars: [
      { label: "Brand SVGs", value: 2 },
      { label: "Stickers", value: 5 },
      { label: "Music", value: 2 },
      { label: "SFX", value: 3, highlight: true },
    ],
  },
  {
    ...base(90),
    type: "code",
    title: "Asset Paths",
    mode: "terminal",
    highlightLine: 1,
    lines: [
      { text: "> ls assets/", kind: "prompt" },
      { text: "brand/  stickers/", kind: "ok" },
      { text: "music/  sfx/", kind: "ok" },
    ],
  },
  {
    ...base(90),
    type: "cta",
    title: "All new assets live",
    button: "Make a video",
    sfx: "assets/sfx/level-up.wav",
  },
];

// Play lofi-groove.mp3 on scenes 1-7 (0..689), then switch cleanly to upbeat-pulse.mp3 on scenes 8-12 (690..1154)
const showcaseMusicSegments: MusicSegment[] = [
  { from: 0, durationInFrames: 690, src: "assets/music/lofi-groove.mp3" },
  { from: 690, durationInFrames: 465, src: "assets/music/upbeat-pulse.mp3" },
];

const defaultProps: PreviewProps = {
  aspect: "16:9",
  fps: 30,
  captions: false,
  music: null,
  musicSegments: showcaseMusicSegments,
  brand: defaultBrand as BrandConfig,
  showOverlay: true,
  showSafeZones: false,
  scenes: allAssetsShowcaseScenes,
};

const verticalProps: PreviewProps = {
  aspect: "9:16",
  fps: 30,
  captions: false,
  music: "assets/music/upbeat-pulse.mp3",
  brand: defaultBrand as BrandConfig,
  showOverlay: true,
  showSafeZones: false,
  scenes: [
    allAssetsShowcaseScenes[0],
    allAssetsShowcaseScenes[1],
    allAssetsShowcaseScenes[2],
    allAssetsShowcaseScenes[5],
    allAssetsShowcaseScenes[6],
    allAssetsShowcaseScenes[11],
  ],
};

const squareProps: PreviewProps = {
  aspect: "1:1",
  fps: 30,
  captions: false,
  music: "assets/music/lofi-groove.mp3",
  brand: defaultBrand as BrandConfig,
  showOverlay: true,
  showSafeZones: false,
  scenes: [
    allAssetsShowcaseScenes[1],
    allAssetsShowcaseScenes[2],
    allAssetsShowcaseScenes[3],
    allAssetsShowcaseScenes[6],
    allAssetsShowcaseScenes[11],
  ],
};

const clientBrandProps: PreviewProps = {
  aspect: "16:9",
  fps: 30,
  captions: false,
  music: "assets/music/upbeat-pulse.mp3",
  brand: novaBrand as BrandConfig,
  showOverlay: true,
  showSafeZones: false,
  scenes: [
    {
      ...base(90),
      type: "stat",
      title: "Nova Velocity",
      value: "420%",
      label: "faster client delivery",
      delta: "4x",
      sfx: "assets/sfx/tap-pop.wav",
    },
    {
      ...base(90),
      type: "phone",
      title: "Nova Brand Sync",
      highlights: ["nova-labs.json", "nova-brand.svg", "Ready to post"],
      phone: {
        frameStyle: "playstore",
        variant: "app",
        screenTitle: "Nova pack ready",
        floatingTag: "NOVA KIT",
        mascotTip: "Brand synced!",
        metricValue: "100%",
        metricLabel: "SYNCED",
        checklist: ["Indigo theme live", "Nova SVG logo", "SFX & music set"],
      },
    },
    {
      ...base(90),
      type: "quote",
      title: "Quote",
      quote: "Motion makes the message obvious.",
      by: "Mo",
    },
  ],
};

const hindiProps: PreviewProps = {
  aspect: "9:16",
  fps: 30,
  captions: true,
  music: "assets/music/lofi-groove.mp3",
  brand: defaultBrand as BrandConfig,
  showOverlay: true,
  showSafeZones: false,
  scenes: [
    {
      ...base(90, "नए एसेट्स अब तैयार हैं"),
      type: "title",
      title: "नए एसेट्स तैयार हैं",
    },
    {
      ...base(95, "तीन आसान स्टेप्स में देखें"),
      type: "steps",
      title: "3 आसान कदम",
      steps: [{ title: "स्टिकर्स चुनें" }, { title: "म्यूज़िक जोड़ें" }, { title: "पोस्ट करें" }],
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
        metricValue: "12",
        metricLabel: "ASSETS",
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
      durationInFrames={1155}
      defaultProps={defaultProps}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="PreviewVertical"
      component={PreviewVideo}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={600}
      defaultProps={verticalProps}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="PreviewSquare"
      component={PreviewVideo}
      width={1080}
      height={1080}
      fps={30}
      durationInFrames={495}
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
      id="Template-Assets"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={105}
      defaultProps={singleTemplateProps(allAssetsShowcaseScenes[1])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Stat"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(allAssetsShowcaseScenes[3])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Steps"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(allAssetsShowcaseScenes[4])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Phone"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={105}
      defaultProps={singleTemplateProps(allAssetsShowcaseScenes[5])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Phone-PlayStore"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={105}
      defaultProps={singleTemplateProps(allAssetsShowcaseScenes[6])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Compare"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(allAssetsShowcaseScenes[8])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Chart"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(allAssetsShowcaseScenes[9])}
      calculateMetadata={metaFromProps}
    />
    <Composition
      id="Template-Code"
      component={PreviewVideo}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={90}
      defaultProps={singleTemplateProps(allAssetsShowcaseScenes[10])}
      calculateMetadata={metaFromProps}
    />
  </>
);
