#!/usr/bin/env node
/**
 * Quick Agent Helper (`npm run quick`): generates a complete, Quality-Guard-ready
 * v3 script.json from a topic or URL in one command (and optionally runs `build.js`).
 *
 * Usage:
 *   npm run quick -- --list
 *   npm run quick -- --topic "Launch MRB Motion" --style product --build
 *   npm run quick -- --topic "AI Video Tool" --style ai --transition slash --build
 *   npm run quick -- --topic "Diwali Sale" --style offer --music hype-bass --build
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
  CALLOUT_PRESETS,
  FLOW_STYLES,
  HIGHLIGHT_STYLES,
  LANG_PRESETS,
  MOTION_PRESETS,
  MUSIC_SHORTHANDS,
  SCENE_TYPES,
  SFX_SHORTHANDS,
  SHORTHAND_IMAGES,
  TEXT_MOTION_PRESETS,
  TRANSITION_PRESETS,
} = require("./schema");
const { runQualityGuard } = require("./quality-guard");

const QUICK_STYLES = ["product", "reel", "website", "tutorial", "promo", "ai", "offer", "launch", "v3"];

function printInventory() {
  console.log(`
🎬 MRB Motion v3.0 Agent Quick Reference

  Scene Types (${SCENE_TYPES.length}):
    Core & Motion : title, bullets, cta, kinetic, assets
    Data & Code   : stat, stats, steps, compare, chart, code, quote
    Screens       : browser, phone (realistic | playstore), spotlight (cursor + zoom)
    V3 Workflows  : prompt (search + before/after), alerts (toasts + chat),
                    offer (flip counter + stamp + rating), roadmap (timeline + arrow),
                    voice (live waveform + cues)

  Fast-Stop Motion Presets (scene.motion):
    ${MOTION_PRESETS.join(", ")}

  Continuous Flow Transitions (scene.flow / continuousFlow: true):
    ${FLOW_STYLES.join(", ")}

  Scene Transition Wipes (scene.transition):
    ${TRANSITION_PRESETS.join(", ")}

  Text Highlight Styles (scene.highlight + inline {{word}}):
    ${HIGHLIGHT_STYLES.join(", ")}

  Text Coming & Going Presets (scene.textMotion):
    ${TEXT_MOTION_PRESETS.join(", ")}

  SVG Callout Arrows (roadmap -> scene.callout):
    ${CALLOUT_PRESETS.join(", ")}

  Browser Viewports (browser / spotlight -> scene.viewport):
    desktop (1440x900), laptop (1280x720), fullhd (1920x1080), mobile (390x844)

  Phone UI (type: "phone" -> phone.frameStyle / phone.variant):
    frameStyle: realistic | playstore   variant: reel | chat | app

  SFX Shorthands (${SFX_SHORTHANDS.length} -> scene.sfx):
    ${SFX_SHORTHANDS.join(", ")}

  Music Shorthands (${MUSIC_SHORTHANDS.length} -> script.music):
    ${MUSIC_SHORTHANDS.join(", ")}

  Image/Sticker Shorthands (assets -> items[].image):
    ${Object.keys(SHORTHAND_IMAGES).join(", ")}

  Quick Generator Styles (--style):
    ${QUICK_STYLES.join(" | ")}
`);
}

function makeQuickScript(opts) {
  const topic = opts.topic || "MRB Motion V3";
  const style = QUICK_STYLES.includes(opts.style)
    ? opts.style
    : opts.aspect === "9:16"
      ? "reel"
      : opts.url
        ? "website"
        : "product";
  const aspect = ASPECTS.includes(opts.aspect) ? opts.aspect : style === "reel" ? "9:16" : "16:9";
  const lang = LANG_PRESETS[opts.lang] ? opts.lang : "en";
  const preset = LANG_PRESETS[lang];
  const motion = MOTION_PRESETS.includes(opts.motion) ? opts.motion : "whip-up";
  const flow = FLOW_STYLES.includes(opts.flow) ? opts.flow : "auto";
  const transition = TRANSITION_PRESETS.includes(opts.transition) ? opts.transition : undefined;
  const highlight = HIGHLIGHT_STYLES.includes(opts.highlight) ? opts.highlight : "marker";
  const viewport = BROWSER_VIEWPORTS.includes(opts.viewport) ? opts.viewport : "desktop";
  const music = MUSIC_SHORTHANDS.includes(opts.music)
    ? opts.music
    : style === "reel"
      ? "chiptune-arcade"
      : style === "promo" || style === "offer"
        ? "promo-beat"
        : style === "ai" || style === "v3"
          ? "ambient-tech"
          : "lofi-groove";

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
        type: "spotlight",
        title: "Click & Focus Spotlight",
        viewport,
        url,
        liveUrl: opts.liveUrl || undefined,
        motion,
        highlight,
        browserTitle: `${topic} in a {{real viewport}}`,
        browserBullets: ["Fast loading UI", "Cursor spotlight", "Ready on web"],
        browserCta: "Try Live",
        sfx: "tap-pop",
        narration: `Take a look at ${topic} inside a crisp ${viewport} browser spotlight.`,
      },
      {
        type: "browser",
        title: "Desktop + Mobile",
        mode: "compare-viewports",
        url,
        liveUrl: opts.liveUrl || undefined,
        transition,
        sfx: "shutter",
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
  } else if (style === "ai") {
    scenes = [
      {
        type: "kinetic",
        title: `{{${topic}}} with AI`,
        textMotion: "mask-reveal",
        highlight,
        sfx: "whoosh",
        narration: `${topic}, automated in seconds with one prompt.`,
      },
      {
        type: "prompt",
        title: "Prompt to Finished Output",
        transition: transition || "slash",
        query: `/video ${topic.toLowerCase()}`,
        buttonLabel: "Generate",
        before: { title: "BEFORE: Manual work", subtitle: "Hours of timeline editing" },
        after: { title: `AFTER: ${topic}`, subtitle: "Ready in 1 click" },
        sfx: "key-tap",
        narration: "Type a single prompt and turn raw text into a polished production.",
      },
      {
        type: "alerts",
        title: "Live Alerts & AI Chat",
        toasts: [
          { title: `${topic} ready`, tag: "DONE", kind: "success" },
          { title: "All 3 sizes built", tag: "16:9 • 9:16", kind: "info" },
        ],
        bubbles: [
          { speaker: "user", side: "right", text: `Generate ${topic}!` },
          { speaker: "mo", side: "left", text: "Done and verified!" },
        ],
        sfx: "ping",
        narration: "Get instant completion alerts across desktop and mobile formats.",
      },
      {
        type: "voice",
        title: "Studio Voice & Audio",
        badgeLabel: "AUTO VOICE SYNC",
        tags: ["English", "Hindi", "Hinglish", "SFX Mix"],
        sfx: "shutter",
        narration: "Includes multi-language voiceover, captions, and balanced sound effects.",
      },
      {
        type: "cta",
        title: "Run it in one line",
        button: "Build Now",
        sfx: "level-up",
        narration: "Run one command and ship faster today.",
      },
    ];
  } else if (style === "offer") {
    scenes = [
      {
        type: "kinetic",
        title: `{{${topic}}}`,
        textMotion: "word-pop",
        highlight,
        sfx: "whoosh",
        narration: `Don't miss this offer on ${topic}.`,
      },
      {
        type: "offer",
        title: "Limited Launch Pricing",
        steps: ["₹4,999", "₹1,999", "₹999"],
        stamps: ["SAVE 80%", "VERIFIED"],
        rating: { score: "4.9", label: "Trusted by Creators", stars: 5 },
        sfx: "thud",
        narration: "Lock in special launch pricing backed by a 4.9 star creator rating.",
      },
      {
        type: "alerts",
        title: "Creators Love It",
        toasts: [
          { title: "New client closed", tag: "+₹24,000", kind: "money" },
          { title: "Order confirmed", tag: "INSTANT", kind: "success" },
        ],
        sfx: "ping",
        narration: "Join creators saving hours on every video delivery.",
      },
      {
        type: "cta",
        title: `Claim ${topic}`,
        button: "Get Access",
        sfx: "level-up",
        narration: "Grab access today and ship your first video in minutes.",
      },
    ];
  } else if (style === "launch") {
    scenes = [
      {
        type: "title",
        title: `Launching {{${topic}}}`,
        motion,
        highlight,
        sfx: "whoosh",
        narration: `Introducing ${topic}, built for speed and scale.`,
      },
      {
        type: "spotlight",
        title: "Clean Interactive UI",
        viewport,
        url: opts.url || "https://mrb.motion",
        browserTitle: `${topic} in {{one click}}`,
        browserBullets: ["Fast workflow", "Plain white UI", "Zero bloat"],
        browserCta: "Launch",
        sfx: "tap-pop",
        narration: "Zoom straight into key product actions with crisp cursor spotlights.",
      },
      {
        type: "roadmap",
        title: "Launch Roadmap",
        transition: transition || "shutters",
        milestones: [
          { tag: "01", title: "Draft" },
          { tag: "02", title: "Voice" },
          { tag: "03", title: "Guard" },
          { tag: "04", title: "Ship" },
        ],
        callout: "curved-arrow",
        calloutLabel: "Live Now!",
        sfx: "whoosh",
        narration: "Go from idea to published assets in four automated stages.",
      },
      {
        type: "cta",
        title: "Ship faster today",
        button: "Try Now",
        sfx: "level-up",
        narration: `Launch with ${topic} today.`,
      },
    ];
  } else if (style === "v3") {
    scenes = [
      {
        type: "spotlight",
        title: "Cursor Click & Zoom Spotlight",
        viewport: "desktop",
        url: opts.url || "https://mrb.motion",
        browserTitle: "Type one line. {{Ship everywhere.}}",
        browserBullets: ["16:9 YouTube", "9:16 Reels", "1:1 Feed"],
        browserCta: "Generate Video",
        highlight,
        sfx: "tap-pop",
        narration: "Highlight any app or website with cursor actions and smooth zoom spotlights.",
      },
      {
        type: "prompt",
        title: "Search Input & Before/After Wipe",
        transition: "slash",
        query: `/video ${topic.toLowerCase()}`,
        buttonLabel: "Create",
        before: { title: "BEFORE: Raw Text", subtitle: "Plain script with zero motion" },
        after: { title: "AFTER: Finished Video", subtitle: "Voice + Captions + MP4" },
        sfx: "key-tap",
        narration: "Animate prompt typing and instant before-and-after wipe comparisons.",
      },
      {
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
        sfx: "ping",
        narration: "Drop notification stacks and crisp dialogue bubbles right on canvas.",
      },
      {
        type: "offer",
        title: "Flip Counter, Stars & Stamps",
        steps: ["₹4,999", "₹1,999", "₹999"],
        stamps: ["SAVE 80%", "APPROVED"],
        rating: { score: "4.9", label: "Verified Creators", stars: 5 },
        sfx: "thud",
        narration: "Showcase price drops, rotating stamp seals, and verified ratings.",
      },
      {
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
        sfx: "whoosh",
        narration: "Animate continuous roadmap timelines and self-drawing SVG callout arrows.",
      },
      {
        type: "voice",
        title: "Voice Wave & New SFX Pack",
        transition: "iris",
        badgeLabel: "LIVE AUDIO PACK",
        tags: ["key-tap", "shutter", "thud", "ping"],
        sfx: "shutter",
        narration: "Pair live animated waveforms with crisp keyboard, shutter, thud, and ping SFX.",
      },
    ];
  } else if (style === "reel") {
    scenes = [
      {
        type: "title",
        title: "Editing one video\n{{takes hours.}}",
        highlight: "strike",
        moMode: "run",
        flow: "curtain",
        sfx: "whoosh",
        narration: `Still editing ${topic} manually? Watch how fast one line works.`,
      },
      {
        type: "code",
        title: "One line in.\n{{Video out.}}",
        highlight: "accent",
        mode: "terminal",
        filename: "mrb-motion",
        progress: true,
        output: "Saved to out/video.mp4",
        lines: [
          { text: `> /video ${topic.toLowerCase()}`, kind: "prompt" },
          { text: "Writing script   5 scenes", kind: "ok" },
          { text: `Recording voice  ${preset.label}`, kind: "ok" },
          { text: "Syncing motion + captions", kind: "ok" },
        ],
        flow: "curtain",
        sfx: "key-burst",
        narration: "Type one command and watch script, voice, and captions build automatically.",
      },
      {
        type: "browser",
        title: "One script.\n{{Every format.}}",
        mode: "trio",
        highlight: "accent",
        flow: "curtain",
        sfx: "ping",
        narration: "Render YouTube, Instagram Reels, and LinkedIn together.",
      },
      {
        type: "offer",
        title: `${topic} Offer`,
        steps: ["₹4,999", "₹999", "₹299"],
        stamps: ["LIFETIME"],
        flow: "whip-left",
        sfx: "thud",
        narration: "Get started today in seconds.",
      },
      {
        type: "cta",
        title: "Type one line.\nGet a finished video.",
        subtitle: "Link in bio",
        button: "Get MRB Motion",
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
        sfx: "key-tap",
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
        sfx: "shutter",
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
        type: "spotlight",
        title: "Web & Studio Ready",
        viewport,
        url: opts.url || "https://mrb.motion",
        motion,
        highlight,
        browserTitle: `${topic} in {{every format}}`,
        browserBullets: ["16:9 YouTube", "9:16 Reels", "1:1 LinkedIn"],
        browserCta: "Export All",
        sfx: "tap-pop",
        narration: "Preview your workspace and render YouTube, Reels, and LinkedIn together.",
      },
      {
        type: "compare",
        title: "Old way vs New way",
        transition,
        left: { label: "Manual", points: ["Hours of editing", "Manual captions", "Slow resizing"] },
        right: { label: topic, highlight: true, points: ["1 command", "Auto voice + sync", "All 3 formats"] },
        sfx: "thud",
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
    continuousFlow: flow !== "none",
    music,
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
  const flagWithValue = new Set([
    "--topic",
    "--style",
    "--aspect",
    "--lang",
    "--url",
    "--live-url",
    "--viewport",
    "--brand",
    "--motion",
    "--flow",
    "--transition",
    "--highlight",
    "--music",
    "--out",
  ]);
  const getFlag = (name) => {
    const idx = args.indexOf(name);
    return idx !== -1 ? args[idx + 1] : null;
  };
  let positionalTopic = null;
  for (let i = 0; i < args.length; i++) {
    if (flagWithValue.has(args[i])) {
      i++;
      continue;
    }
    if (!args[i].startsWith("--") && !positionalTopic) {
      positionalTopic = args[i];
    }
  }

  const script = makeQuickScript({
    topic: getFlag("--topic") || positionalTopic,
    style: getFlag("--style"),
    aspect: getFlag("--aspect"),
    lang: getFlag("--lang"),
    url: getFlag("--url"),
    liveUrl: getFlag("--live-url"),
    viewport: getFlag("--viewport"),
    brand: getFlag("--brand"),
    motion: getFlag("--motion"),
    flow: getFlag("--flow"),
    transition: getFlag("--transition"),
    highlight: getFlag("--highlight"),
    music: getFlag("--music"),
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

module.exports = { makeQuickScript, QUICK_STYLES };
