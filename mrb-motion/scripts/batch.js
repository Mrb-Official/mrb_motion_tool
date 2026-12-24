#!/usr/bin/env node
/**
 * Batch + Multi-language runner: turns a topics manifest into per-language
 * scripts, Quality Guard checks, Upload Packs, and optional MP4 renders (`--render`).
 *
 * Usage:
 *   node scripts/batch.js examples/topics-batch.json
 *   node scripts/batch.js examples/topics-batch.json --render --no-voice
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { ROOT, LANG_PRESETS, loadJson, slugify } = require("./schema");
const { runQualityGuard } = require("./quality-guard");
const { generateUploadPack } = require("./upload-pack");

function makeTopicScript(item, lang, defaultBrand, aspect) {
  const preset = LANG_PRESETS[lang] || LANG_PRESETS.en;
  const isHi = lang === "hi";
  const isHinglish = lang === "hinglish";

  const ctaTitle = isHi ? "अगला वीडियो अभी बनाएँ" : isHinglish ? "Agla video ek line mein banayein" : "Ship your next video today";
  const btn = isHi ? "शुरू करें" : "Make a video";

  return {
    aspect: aspect || "16:9",
    language: lang,
    voice: preset.voice,
    captions: false,
    brand: item.brand || defaultBrand || undefined,
    scenes: [
      {
        type: "title",
        title: item.title,
        narration: `${item.title}. ${item.hook}`,
      },
      {
        type: "stat",
        title: isHi ? "मुख्य आँकड़ा" : isHinglish ? "Main highlight" : "Key metric",
        value: item.metricValue || "3x",
        label: item.metricLabel || "faster output",
        narration: `${item.metricValue || "3x"} ${item.metricLabel || "faster output"}.`,
      },
      {
        type: "steps",
        title: isHi ? "3 आसान कदम" : isHinglish ? "3 simple steps" : "3 quick steps",
        steps: (item.points || ["Pick topic", "Run command", "Post everywhere"]).slice(0, 3).map((p) => ({
          title: p,
        })),
        narration: (item.points || ["Pick topic", "Run command", "Post everywhere"]).join(". ") + ".",
      },
      {
        type: "phone",
        title: isHi ? "रील प्रिव्यू" : "Reels & LinkedIn",
        phone: {
          frameStyle: "playstore",
          variant: "reel",
          screenTitle: item.title,
          captionLine: item.title,
          floatingTag: lang.toUpperCase(),
          mascotTip: "Ready!",
        },
        narration: item.hook,
      },
      {
        type: "cta",
        title: ctaTitle,
        button: btn,
        narration: ctaTitle,
      },
    ],
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const input = args.find((a) => !a.startsWith("--"));
  if (!input) {
    console.error("Usage: node scripts/batch.js <topics-batch.json> [--render] [--no-voice]");
    process.exit(2);
  }

  const doRender = args.includes("--render");
  const noVoice = args.includes("--no-voice");
  const manifest = loadJson(path.resolve(ROOT, input));
  const formats = manifest.formats || ["16:9", "9:16", "1:1"];
  const languages = manifest.languages || ["en"];
  const items = manifest.topics || [];
  const batchOut = path.join(ROOT, "out", "batch");
  fs.mkdirSync(batchOut, { recursive: true });

  const summary = [];
  for (const item of items) {
    for (const lang of languages) {
      const slug = `${slugify(item.title)}-${lang}`;
      const baseScript = makeTopicScript(item, lang, manifest.brand, formats[0]);
      const packDir = generateUploadPack(baseScript, { slug, brand: manifest.brand });

      for (const aspect of formats) {
        const script = makeTopicScript(item, lang, manifest.brand, aspect);
        const tag = `${slug}-${aspect.replace(":", "x")}`;
        const scriptPath = path.join(batchOut, `${tag}.script.json`);
        fs.writeFileSync(scriptPath, JSON.stringify(script, null, 2), "utf8");

        const guard = runQualityGuard(script);
        if (!guard.ok) {
          console.error(`✘ Quality Guard failed for ${tag}: ${guard.errors.join("; ")}`);
          process.exit(1);
        }

        if (doRender) {
          const buildArgs = [path.join(__dirname, "build.js"), scriptPath, "--no-open", "--no-pack"];
          if (noVoice) buildArgs.push("--no-voice");
          const r = spawnSync(process.execPath, buildArgs, { stdio: "inherit" });
          if (r.status !== 0) process.exit(r.status || 1);
          const builtMp4 = path.join(ROOT, "out", "video.mp4");
          if (fs.existsSync(builtMp4)) {
            fs.copyFileSync(builtMp4, path.join(batchOut, `${tag}.mp4`));
          }
        }
        summary.push({ tag, aspect, warnings: guard.warnings.length, pack: path.relative(ROOT, packDir) });
      }
    }
  }

  console.log(`\n📚 Batch completed (${summary.length} format scripts across ${items.length} topics):`);
  summary.forEach((row) => {
    console.log(`  ✔ ${row.tag.padEnd(40)} warnings=${row.warnings}  pack=${row.pack}`);
  });
  console.log("");
}

module.exports = { makeTopicScript };
