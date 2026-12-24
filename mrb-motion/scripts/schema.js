const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DEFAULT_BRAND_PATH = path.join(ROOT, "brand.json");

const ASPECTS = ["16:9", "9:16", "1:1"];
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
];

const LANG_PRESETS = {
  en: { voice: "en-IN-NeerjaNeural", label: "English (India)" },
  hi: { voice: "hi-IN-SwaraNeural", label: "Hindi" },
  hinglish: { voice: "en-IN-NeerjaNeural", label: "Hinglish" },
};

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
  });

  return { errors, warnings };
}

module.exports = {
  ROOT,
  DEFAULT_BRAND_PATH,
  ASPECTS,
  SCENE_TYPES,
  LANG_PRESETS,
  loadJson,
  loadBrand,
  slugify,
  estimateWords,
  estimateDurationSec,
  validateScript,
};
