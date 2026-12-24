#!/usr/bin/env node
/**
 * Quick Agent Helper (`npm run quick`): generates a complete, Quality-Guard-ready
 * V2 script.json from a topic or URL in one command (and optionally runs `build.js`).
 *
 * Usage:
 *   npm run quick -- --list
 *   npm run quick -- --topic "Launch MRB Motion V2" --style product --out script.json
 *   npm run quick -- --url https://example.com --style website --viewport desktop --build
 *   npm run quick -- --topic "3 AI Video Tips" --style reel --aspect 9:16 --lang hinglish --build
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const {
  ROOT,
  ASPECTS,
  BROWSER_VIEWPORTS,
  HIGHLIGHT_STYLES,
  LANG_PRESETS,
  MOTION_PRESETS,
  SCENE_TYPES,
  SHORTHAND_IMAGES,
  TEXT_MOTION_PRESETS,
} = require("./schema");
const { runQualityGuard } = require("./quality-guard");

function printInventory() {
  console.log(`
🎬 MRB Motion Quick Reference (for AI agents)

  Scene Types (${SCENE_TYPES.length}):
    ${SCENE_TYPES.join(", ")}

  Fast-Stop Motion Presets (scene.motion):
    ${MOTION_PRESETS.join(", ")}

  Text Highlight Styles (scene.highlight + inline {{word}}):
    ${HIGHLIGHT_STYLES.join(", ")}

  Text Coming & Going Presets (scene.textMotion):
    ${TEXT_MOTION_PRESETS.join(", ")}

  Browser Viewports (type: "browser" -> scene.viewport):
    desktop (1440x900), laptop (1280x720), fullhd (1920x1080), mobile (390x844)

  Phone UI (type: "phone" -> phone.frameStyle / phone.variant):
    frameStyle: realistic | playstore   variant: reel | chat | app

  SFX Shorthands (scene.sfx):
    whoosh, tap-pop, level-up, pop, chime

  Music Shorthands (script.music):
    lofi-groove, upbeat-pulse, calm-pad, warm-pad

  Image/Sticker Shorthands (type: "assets" -> items[].image):
    ${Object.keys(SHORTHAND_IMAGES).join(", ")}

  Quick Generator Styles (--style):
    product | reel | website | tutorial | promo
`);
}

function makeQuickScript(opts) {
  const topic = opts.topic || "MRB Motion V2";
  const style = opts.style || (opts.aspect === "9:16" ? "reel" : opts.url ? "website" : "product");
  const aspect = ASPECTS.includes(opts.aspect) ? opts.aspect : style === "reel" ? "9:16" : "16:9";
  const lang = LANG_PRESETS[opts.lang] ? opts.lang : "en";
  const preset = LANG_PRESETS[lang];
  const motion = MOTION_PRESETS.includes(opts.motion) ? opts.motion : "whip-up";
  const highlight = HIGHLIGHT_STYLES.includes(opts.highlight) ? opts.highlight : "marker";
  const viewport = BROWSER_VIEWPORTS.includes(opts.viewport) ? opts.viewport : "desktop";

  let scenes;

  if (style === "website") {
    const url = opts.url || "https://mrb.motion";
    scenes = [
      {
        type: "kinetic",
        title: `Meet {{${topic}}}`,
        textMotion: "mask-reveal",
        highlight,
        sfx: "whoosh",
        narration: `Meet ${topic}. Here is a quick walkthrough of how it works.`,
      },
      {
        type: "browser",
        title: "Desktop view",
        viewport,
        url,
        liveUrl: opts.liveUrl || undefined,
        motion,
        highlight,
        browserTitle: `${topic} in a {{real viewport}}`,
        browserBullets: ["Fast loading UI", "Clean layout", "Ready on web"],
        sfx: "tap-pop",
        narration: `First, take a look at the full ${viewport} browser experience.`,
      },
      {
        type: "browser",
        title: "Desktop + Mobile",
        mode: "compare-viewports",
        url,
        liveUrl: opts.liveUrl || undefined,
        sfx: "tap-pop",
        narration: "It adapts cleanly across laptop and mobile screen sizes.",
      },
      {
        type: "cta",
        title: `Try ${topic}`,
        button: "Visit site",
        sfx: "level-up",
        narration: `Try ${topic} today and see it in action.`,
      },
    ];
  } else if (style === "reel") {
    scenes = [
      {
        type: "kinetic",
        title: `{{${topic}}}`,
        textMotion: "word-pop",
        highlight,
        sfx: "whoosh",
        narration: `${topic}. Let's break it down in under thirty seconds.`,
      },
      {
        type: "stat",
        title: "Why it matters",
        value: "3x",
        label: "faster results",
        delta: "3x",
        sfx: "tap-pop",
        narration: "Get up to three times faster results with a clean workflow.",
      },
      {
        type: "steps",
        title: "3 quick steps",
        steps: [{ title: "Pick one idea" }, { title: "Run one line" }, { title: "Post everywhere" }],
        sfx: "tap-pop",
        narration: "Pick one idea, run one line, and post everywhere.",
      },
      {
        type: "phone",
        title: "Reel ready",
        phone: {
          frameStyle: "playstore",
          variant: "reel",
          screenTitle: topic,
          captionLine: topic,
          floatingTag: "REEL READY",
          mascotTip: "Fast & clean!",
          metricValue: "100%",
          metricLabel: "READY",
          ctaLabel: "Save Reel",
        },
        sfx: "tap-pop",
        narration: "Formatted cleanly for Instagram Reels, Shorts, and WhatsApp.",
      },
      {
        type: "cta",
        title: "Start now",
        button: "Make a video",
        sfx: "level-up",
        narration: "Start now with one command.",
      },
    ];
  } else if (style === "tutorial") {
    scenes = [
      {
        type: "title",
        title: `How to: {{${topic}}}`,
        motion,
        highlight,
        sfx: "whoosh",
        narration: `Here is how to set up ${topic} in three quick steps.`,
      },
      {
        type: "steps",
        title: "Step by step",
        steps: [{ title: "Install once" }, { title: "Write config" }, { title: "Run build" }],
        sfx: "tap-pop",
        narration: "Install once, write your config, and run the build command.",
      },
      {
        type: "code",
        title: "Run this command",
        mode: "terminal",
        highlightLine: 1,
        lines: [
          { text: "> npm run video -- script.json", kind: "prompt" },
          { text: "Quality Guard passed", kind: "ok" },
          { text: "Saved out/video.mp4", kind: "ok" },
        ],
        sfx: "tap-pop",
        narration: "Run npm run video and your MP4 renders automatically.",
      },
      {
        type: "browser",
        title: "Preview in Studio",
        viewport: "laptop",
        url: "http://localhost:3000",
        motion,
        browserTitle: "{{Live}} preview ready",
        browserBullets: ["Instant reload", "16:9, 9:16, 1:1", "Zero timeline edits"],
        narration: "Inspect every scene inside Remotion Studio.",
      },
      {
        type: "cta",
        title: "Try it today",
        button: "Run now",
        sfx: "level-up",
        narration: "Try it today and ship faster.",
      },
    ];
  } else if (style === "promo") {
    scenes = [
      {
        type: "kinetic",
        title: `{{${topic}}} is here`,
        textMotion: "mask-reveal",
        highlight,
        sfx: "whoosh",
        narration: `${topic} is here, built for fast creators and agencies.`,
      },
      {
        type: "assets",
        title: "Built-in motion kit",
        motion: "punch-scale",
        items: [
          { label: "Fast Motion", image: "mo-rocket" },
          { label: "Smart Ideas", image: "mo-idea" },
          { label: "Ready to Ship", image: "mo-celebrate" },
        ],
        sfx: "tap-pop",
        narration: "Includes custom mascot poses, audio SFX, and reusable motion primitives.",
      },
      {
        type: "phone",
        title: "Looks great on mobile",
        highlights: ["Pure white UI", "Big crisp titles", "Upload pack included"],
        phone: {
          frameStyle: "realistic",
          variant: "reel",
          screenTitle: topic,
          captionLine: "Ship every format",
          ctaLabel: "Export MP4",
        },
        sfx: "tap-pop",
        narration: "Every scene adapts cleanly across desktop and mobile screens.",
      },
      {
        type: "cta",
        title: "Ship your next cut",
        button: "Get started",
        sfx: "level-up",
        narration: "Ship your next cut today.",
      },
    ];
  } else {
    // default: product
    scenes = [
      {
        type: "title",
        title: `${topic}: {{One Line}}`,
        motion,
        highlight,
        sfx: "whoosh",
        narration: `${topic}. One command takes you from idea to finished video.`,
      },
      {
        type: "stat",
        title: "Built for speed",
        value: "10x",
        label: "faster video workflow",
        delta: "10x",
        sfx: "tap-pop",
        narration: "Ship videos ten times faster without touching a manual timeline.",
      },
      {
        type: "browser",
        title: "Web & Studio Ready",
        viewport,
        url: opts.url || "https://mrb.motion",
        motion,
        highlight,
        browserTitle: `${topic} in {{every format}}`,
        browserBullets: ["16:9 YouTube", "9:16 Reels", "1:1 LinkedIn"],
        sfx: "tap-pop",
        narration: "Preview your workspace and render YouTube, Reels, and LinkedIn together.",
      },
      {
        type: "compare",
        title: "Old way vs New way",
        left: { label: "Manual", points: ["Hours of editing", "Manual captions", "Slow resizing"] },
        right: { label: topic, highlight: true, points: ["1 command", "Auto voice + sync", "All 3 formats"] },
        sfx: "tap-pop",
        narration: "Replace hours of manual editing with one automated command.",
      },
      {
        type: "cta",
        title: "Ready to ship?",
        button: "Make a video",
        sfx: "level-up",
        narration: "Ready to ship? Make your next video today.",
      },
    ];
  }

  return {
    aspect,
    language: lang,
    voice: preset.voice,
    captions: false,
    music: style === "reel" || style === "promo" ? "upbeat-pulse" : "lofi-groove",
    brand: opts.brand || undefined,
    scenes,
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (!args.length || args.includes("--list") || args.includes("--help")) {
    printInventory();
    process.exit(0);
  }
  const getFlag = (name) => {
    const idx = args.indexOf(name);
    return idx !== -1 ? args[idx + 1] : null;
  };

  const script = makeQuickScript({
    topic: getFlag("--topic") || args.find((a) => !a.startsWith("--")),
    style: getFlag("--style"),
    aspect: getFlag("--aspect"),
    lang: getFlag("--lang"),
    url: getFlag("--url"),
    liveUrl: getFlag("--live-url"),
    viewport: getFlag("--viewport"),
    brand: getFlag("--brand"),
    motion: getFlag("--motion"),
    highlight: getFlag("--highlight"),
  });

  const guard = runQualityGuard(script);
  if (!guard.ok) {
    console.error("✘ Quality Guard failed:\n  - " + guard.errors.join("\n  - "));
    process.exit(1);
  }

  const outRel = getFlag("--out") || "script.json";
  const outAbs = path.resolve(ROOT, outRel);
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  fs.writeFileSync(outAbs, JSON.stringify(script, null, 2), "utf8");
  console.log(`\n⚡ Quick script written: ${path.relative(ROOT, outAbs)} (${script.scenes.length} scenes, ${script.aspect})`);

  if (args.includes("--build") || args.includes("--render")) {
    const buildArgs = [path.join(__dirname, "build.js"), outAbs];
    for (const flag of ["--all-formats", "--no-voice", "--no-render", "--no-open", "--no-pack", "--safe-zones"]) {
      if (args.includes(flag)) buildArgs.push(flag);
    }
    if (getFlag("--brand")) buildArgs.push("--brand", getFlag("--brand"));
    const r = spawnSync(process.execPath, buildArgs, { stdio: "inherit" });
    process.exit(r.status || 0);
  }
}

module.exports = { makeQuickScript };
