const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_BRAND_PATH = path.join(ROOT, "brand.json");

const ASPECTS = ["16:9", "9:16", "1:1"];
const MOTION_PRESETS = ["whip-up", "drop-slam", "whip-left", "whip-right", "punch-scale", "shutter-wipe"];
const TRANSITION_PRESETS = ["curtain", "slash", "shutters", "iris", "whip"];
const FLOW_STYLES = ["auto", "curtain", "whip-left", "whip-right", "crane-up", "zoom-morph", "none"];
const FLOW_OVERLAP = 14;
const HIGHLIGHT_STYLES = ["marker", "underline", "pill", "box", "strike", "bracket", "accent"];
const TEXT_MOTION_PRESETS = ["mask-reveal", "snap-up", "word-pop", "typewriter", "split-slide", "flip-drop"];
const CALLOUT_PRESETS = ["curved-arrow", "loop-circle", "underline-swoosh", "straight-arrow"];
const BROWSER_VIEWPORTS = ["desktop", "laptop", "fullhd", "mobile"];
const SFX_SHORTHANDS = [
  "whoosh",
  "tap-pop",
  "level-up",
  "pop",
  "chime",
  "key-tap",
  "key-burst",
  "shutter",
  "thud",
  "ping",
];
const MUSIC_SHORTHANDS = [
  "chiptune-arcade",
  "promo-beat",
  "lofi-groove",
  "upbeat-pulse",
  "calm-pad",
  "warm-pad",
  "ambient-tech",
  "hype-bass",
];

const SCENE_TYPES = [
  "title",
  "bullets",
  "cta",
  "stat",
  "stats",
  "quote",
  "steps",
  "compare",
  "chart",
  "code",
  "phone",
  "browser",
  "kinetic",
  "assets",
  "spotlight",
  "prompt",
  "alerts",
  "offer",
  "roadmap",
  "voice",
];

const SHORTHAND_IMAGES = {
  "mo-celebrate": "assets/stickers/mo-celebrate.svg",
  "mo-idea": "assets/stickers/mo-idea.svg",
  "mo-rocket": "assets/stickers/mo-rocket.svg",
  "play-badge": "assets/stickers/play-badge.svg",
  waveform: "assets/stickers/waveform.svg",
  "mrb-lockup": "assets/brand/mrb-lockup.svg",
  "nova-brand": "assets/brand/nova-brand.svg",
  "mo-badge": "assets/brand/mo-badge.svg",
  "acme-logo": "assets/brand/acme-logo.svg",
};

const LANG_PRESETS = {
  en: { voice: "en-IN-NeerjaExpressiveNeural", label: "English (India)" },
  hi: { voice: "hi-IN-SwaraNeural", label: "Hindi (Female)" },
  hinglish: { voice: "en-IN-NeerjaExpressiveNeural", label: "Hinglish" },
};

function computeTotalFrames(scenes, continuousFlow = true, defaultOverlap = FLOW_OVERLAP) {
  if (!Array.isArray(scenes) || !scenes.length) return 30;
  const overlapBetween = (idx) => {
    if (!continuousFlow || idx >= scenes.length - 1) return 0;
    if (scenes[idx].flow === "none" || scenes[idx + 1].flow === "none") return 0;
    const minLen = Math.min(scenes[idx].durationInFrames || 90, scenes[idx + 1].durationInFrames || 90);
    return Math.min(defaultOverlap, Math.floor(minLen * 0.22));
  };
  let cursor = 0;
  let endMax = 0;
  for (let i = 0; i < scenes.length; i++) {
    const overlapIn = i > 0 ? overlapBetween(i - 1) : 0;
    const start = Math.max(0, cursor - overlapIn);
    cursor = start + (scenes[i].durationInFrames || 90);
    endMax = Math.max(endMax, cursor);
  }
  return Math.max(30, endMax);
}

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function loadBrand(brandArg) {
  if (brandArg && typeof brandArg === "object") return brandArg;
  const target = brandArg ? path.resolve(ROOT, brandArg) : DEFAULT_BRAND_PATH;
  if (!fs.existsSync(target)) {
    throw new Error(`Brand file not found: ${target}`);
  }
  return loadJson(target);
}

function resolveImageRef(ref) {
  if (!ref || typeof ref !== "string") return null;
  const mapped = SHORTHAND_IMAGES[ref] || ref;
  const candidates = [path.join(ROOT, "public", mapped), path.resolve(ROOT, mapped)];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function slugify(text) {
  return (
    String(text || "video")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "video"
  );
}

function estimateWords(text, durationSec) {
  const tokens = String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return [];
  const totalWeight = tokens.reduce((sum, tok) => sum + Math.max(2, tok.length), 0);
  let t = 0.15;
  const usable = Math.max(0.5, durationSec - 0.3);
  return tokens.map((tok) => {
    const d = (Math.max(2, tok.length) / totalWeight) * usable;
    const entry = { text: tok, start: +t.toFixed(3), end: +(t + d).toFixed(3) };
    t += d;
    return entry;
  });
}

function estimateDurationSec(scene) {
  if (Number.isFinite(scene.durationInFrames) && scene.durationInFrames > 0) {
    return scene.durationInFrames / 30;
  }
  const speech = String(scene.narration || scene.title || "").trim();
  const wc = speech ? speech.split(/\s+/).length : 6;
  return Math.max(3.0, Math.min(12.0, wc / 2.4 + 0.8));
}

function validateScript(script) {
  const errors = [];
  const warnings = [];

  if (!script || typeof script !== "object") {
    errors.push("Script root must be a JSON object");
    return { errors, warnings };
  }
  if (script.aspect && !ASPECTS.includes(script.aspect)) {
    errors.push(`aspect must be one of ${ASPECTS.join(", ")}`);
  }
  if (script.language && !LANG_PRESETS[script.language]) {
    errors.push(`language must be one of ${Object.keys(LANG_PRESETS).join(", ")}`);
  }
  if (!Array.isArray(script.scenes) || script.scenes.length < 1 || script.scenes.length > 20) {
    errors.push("scenes must be an array with 1 to 20 items");
    return { errors, warnings };
  }

  script.scenes.forEach((s, i) => {
    const at = `scenes[${i}]`;
    if (!SCENE_TYPES.includes(s.type)) {
      errors.push(`${at}.type must be one of ${SCENE_TYPES.join(", ")}`);
      return;
    }
    if (typeof s.title !== "string" || !s.title.trim()) {
      errors.push(`${at}.title is required`);
    }
    if (!s.narration && !s.durationInFrames) {
      errors.push(`${at}.narration (or durationInFrames) is required`);
    }
    if (s.motion && !MOTION_PRESETS.includes(s.motion)) {
      errors.push(`${at}.motion must be one of ${MOTION_PRESETS.join(", ")}`);
    }
    if (s.flow && !FLOW_STYLES.includes(s.flow)) {
      errors.push(`${at}.flow must be one of ${FLOW_STYLES.join(", ")}`);
    }
    if (s.transition && !TRANSITION_PRESETS.includes(s.transition)) {
      errors.push(`${at}.transition must be one of ${TRANSITION_PRESETS.join(", ")}`);
    }
    if (s.highlight && !HIGHLIGHT_STYLES.includes(s.highlight)) {
      errors.push(`${at}.highlight must be one of ${HIGHLIGHT_STYLES.join(", ")}`);
    }
    if (s.textMotion && !TEXT_MOTION_PRESETS.includes(s.textMotion)) {
      errors.push(`${at}.textMotion must be one of ${TEXT_MOTION_PRESETS.join(", ")}`);
    }
    if (s.type === "bullets" && (!Array.isArray(s.bullets) || s.bullets.length < 2 || s.bullets.length > 6)) {
      errors.push(`${at}.bullets must have 2 to 6 items`);
    }
    if (s.type === "stat") {
      if (typeof s.value !== "string" || !s.value.trim()) errors.push(`${at}.value is required`);
      if (typeof s.label !== "string" || !s.label.trim()) errors.push(`${at}.label is required`);
    }
    if (s.type === "stats" && (!Array.isArray(s.items) || s.items.length < 1 || s.items.length > 4)) {
      errors.push(`${at}.items must have 1 to 4 entries`);
    }
    if (s.type === "quote" && (typeof s.quote !== "string" || !s.quote.trim())) {
      errors.push(`${at}.quote is required`);
    }
    if (s.type === "steps" && (!Array.isArray(s.steps) || s.steps.length < 2 || s.steps.length > 5)) {
      errors.push(`${at}.steps must have 2 to 5 items`);
    }
    if (s.type === "compare") {
      if (!s.left || !Array.isArray(s.left.points) || !s.left.points.length) {
        errors.push(`${at}.left.points is required`);
      }
      if (!s.right || !Array.isArray(s.right.points) || !s.right.points.length) {
        errors.push(`${at}.right.points is required`);
      }
    }
    if (s.type === "chart" && (!Array.isArray(s.bars) || s.bars.length < 2 || s.bars.length > 6)) {
      errors.push(`${at}.bars must have 2 to 6 bars`);
    }
    if (s.type === "code" && (!Array.isArray(s.lines) || s.lines.length < 1 || s.lines.length > 10)) {
      errors.push(`${at}.lines must have 1 to 10 lines`);
    }
    if (s.type === "phone") {
      if (!s.phone || typeof s.phone.screenTitle !== "string") {
        errors.push(`${at}.phone.screenTitle is required`);
      } else if (s.phone.frameStyle && !["realistic", "playstore"].includes(s.phone.frameStyle)) {
        errors.push(`${at}.phone.frameStyle must be "realistic" or "playstore"`);
      }
    }
    if ((s.type === "browser" || s.type === "spotlight") && s.viewport && !BROWSER_VIEWPORTS.includes(s.viewport)) {
      errors.push(`${at}.viewport must be one of ${BROWSER_VIEWPORTS.join(", ")}`);
    }
    if (s.type === "assets" && (!Array.isArray(s.items) || !s.items.length)) {
      errors.push(`${at}.items must be a non-empty array of { label, image }`);
    }
    if (s.type === "prompt" && (typeof s.query !== "string" || !s.query.trim())) {
      errors.push(`${at}.query is required`);
    }
    if (s.type === "alerts") {
      const hasToasts = Array.isArray(s.toasts) && s.toasts.length > 0;
      const hasBubbles = Array.isArray(s.bubbles) && s.bubbles.length > 0;
      if (!hasToasts && !hasBubbles) {
        errors.push(`${at} requires non-empty toasts and/or bubbles`);
      }
    }
    if (s.type === "offer" && (!Array.isArray(s.steps) || !s.steps.length || s.steps.length > 6)) {
      errors.push(`${at}.steps must have 1 to 6 string entries`);
    }
    if (s.type === "roadmap") {
      if (!Array.isArray(s.milestones) || s.milestones.length < 2 || s.milestones.length > 5) {
        errors.push(`${at}.milestones must have 2 to 5 { tag, title } items`);
      }
      if (s.callout && !CALLOUT_PRESETS.includes(s.callout)) {
        errors.push(`${at}.callout must be one of ${CALLOUT_PRESETS.join(", ")}`);
      }
    }
  });

  return { errors, warnings };
}

module.exports = {
  ROOT,
  DEFAULT_BRAND_PATH,
  ASPECTS,
  MOTION_PRESETS,
  TRANSITION_PRESETS,
  FLOW_STYLES,
  FLOW_OVERLAP,
  HIGHLIGHT_STYLES,
  TEXT_MOTION_PRESETS,
  CALLOUT_PRESETS,
  BROWSER_VIEWPORTS,
  SFX_SHORTHANDS,
  MUSIC_SHORTHANDS,
  SCENE_TYPES,
  SHORTHAND_IMAGES,
  LANG_PRESETS,
  computeTotalFrames,
  loadJson,
  loadBrand,
  resolveImageRef,
  slugify,
  estimateWords,
  estimateDurationSec,
  validateScript,
};
