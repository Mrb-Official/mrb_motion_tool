#!/usr/bin/env node
/**
 * Build Remotion preview props from a v2 script.json.
 * Supports multi-format output (`--all-formats` => 16:9, 9:16, 1:1), brand kits,
 * offline word timing estimation, and optional edge-tts voice generation (`--voice`).
 * Does NOT render video or launch Remotion Studio unless `--render` is passed.
 *
 * Usage:
 *   node scripts/build-preview.js examples/showcase-v2.json
 *   node scripts/build-preview.js examples/showcase-v2.json --all-formats --brand brands/acme-studio.json
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const {
  ROOT,
  ASPECTS,
  LANG_PRESETS,
  loadJson,
  loadBrand,
  slugify,
  estimateWords,
  estimateDurationSec,
  validateScript,
} = require("./schema");
const { runQualityGuard } = require("./quality-guard");

function buildPropsForAspect(script, aspect, opts = {}) {
  const fps = 30;
  const brand = loadBrand(opts.brand || script.brand);
  const lang = LANG_PRESETS[script.language || "en"] || LANG_PRESETS.en;
  const voiceName = script.voice || lang.voice;
  const rate = script.rate || "+0%";
  const slug = slugify(opts.slug || script.scenes[0]?.title || "preview");
  const genDir = path.join(ROOT, "public", "generated", `${slug}-${aspect.replace(":", "x")}`);
  fs.mkdirSync(genDir, { recursive: true });

  const scenes = script.scenes.map((scene, idx) => {
    let durationSec = estimateDurationSec(scene);
    let words = Array.isArray(scene.words) ? scene.words : [];
    let audio = scene.audio ?? null;

    if (opts.useVoice && scene.narration) {
      const voicePy = path.resolve(ROOT, "..", "mrb-motion", "scripts", "voice.py");
      if (fs.existsSync(voicePy)) {
        const txt = path.join(genDir, `scene-${idx}.txt`);
        const mp3 = path.join(genDir, `scene-${idx}.mp3`);
        const wjson = path.join(genDir, `scene-${idx}.words.json`);
        fs.writeFileSync(txt, scene.narration, "utf8");
        const r = spawnSync(
          "python3",
          [voicePy, "--text-file", txt, "--voice", voiceName, "--rate", rate, "--out-audio", mp3, "--out-words", wjson],
          { encoding: "utf8" }
        );
        if (r.status === 0 && fs.existsSync(mp3)) {
          audio = `generated/${slug}-${aspect.replace(":", "x")}/scene-${idx}.mp3`;
          try {
            words = JSON.parse(fs.readFileSync(wjson, "utf8"));
            if (words.length) durationSec = Math.max(2.5, words[words.length - 1].end + 0.6);
          } catch {
            words = [];
          }
        }
      }
    }

    if (!words.length && scene.narration) {
      words = estimateWords(scene.narration, durationSec);
    }

    const durationInFrames =
      Number.isFinite(scene.durationInFrames) && scene.durationInFrames >= 30
        ? scene.durationInFrames
        : Math.max(fps * 2, Math.ceil((durationSec + 0.4) * fps));

    const { narration, ...rest } = scene;
    return {
      ...rest,
      audio,
      words,
      durationInFrames,
    };
  });

  let music = null;
  if (script.music !== false) {
    const candidate = typeof script.music === "string" ? script.music : "assets/music/warm-pad.mp3";
    if (fs.existsSync(path.join(ROOT, "public", candidate))) {
      music = candidate;
    }
  }

  return {
    aspect,
    fps,
    captions: script.captions !== false,
    music,
    brand,
    showOverlay: script.showOverlay !== false,
    showSafeZones: Boolean(opts.safeZones ?? script.showSafeZones),
    scenes,
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const input = args.find((a) => !a.startsWith("--"));
  if (!input) {
    console.error(
      "Usage: node scripts/build-preview.js <script.json> [--aspect 16:9|9:16|1:1] [--all-formats] [--brand file.json] [--safe-zones] [--voice]"
    );
    process.exit(2);
  }

  const getFlag = (name) => {
    const idx = args.indexOf(name);
    return idx !== -1 ? args[idx + 1] : null;
  };

  const script = loadJson(path.resolve(ROOT, input));
  const v = validateScript(script);
  if (v.errors.length) {
    console.error("Script validation failed:\n  - " + v.errors.join("\n  - "));
    process.exit(1);
  }

  const allFormats = args.includes("--all-formats");
  const formats = allFormats ? ASPECTS : [getFlag("--aspect") || script.aspect || "16:9"];
  const slug = slugify(path.basename(input, path.extname(input)));
  const brandFlag = getFlag("--brand");
  const safeZones = args.includes("--safe-zones");
  const useVoice = args.includes("--voice");

  const outDir = path.join(ROOT, "public", "generated");
  fs.mkdirSync(outDir, { recursive: true });

  const written = [];
  for (const aspect of formats) {
    const props = buildPropsForAspect(script, aspect, { brand: brandFlag, safeZones, useVoice, slug });
    const guard = runQualityGuard(props);
    if (!guard.ok) {
      console.error(`Quality Guard failed for ${aspect}:\n  - ` + guard.errors.join("\n  - "));
      process.exit(1);
    }
    const outFile = path.join(outDir, `props-${slug}-${aspect.replace(":", "x")}.json`);
    fs.writeFileSync(outFile, JSON.stringify(props, null, 2), "utf8");
    written.push({ aspect, file: path.relative(ROOT, outFile), warnings: guard.warnings.length });
  }

  console.log("\n🎬 MRB Motion Preview Props Ready:");
  written.forEach((w) => {
    console.log(`  ✔ ${w.aspect.padEnd(4)} -> ${w.file} (Quality Guard warnings: ${w.warnings})`);
  });
  console.log("");
}

module.exports = { buildPropsForAspect };
