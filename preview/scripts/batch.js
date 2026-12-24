#!/usr/bin/env node
/**
 * Batch + Multi-language runner: turns a list of topics into scripts,
 * multi-format props (16:9, 9:16, 1:1), Quality Guard checks, and Upload Packs.
 * Never renders or launches Studio unless explicitly told.
 *
 * Usage:
 *   node scripts/batch.js examples/topics-batch.json
 */
const fs = require("fs");
const path = require("path");
const { ROOT, LANG_PRESETS, loadJson, slugify } = require("./schema");
const { buildPropsForAspect } = require("./build-preview");
const { runQualityGuard } = require("./quality-guard");
const { generateUploadPack } = require("./upload-pack");

function makeTopicScript(item, lang, defaultBrand) {
  const preset = LANG_PRESETS[lang] || LANG_PRESETS.en;
  const isHi = lang === "hi";
  const isHinglish = lang === "hinglish";

  const kicker = isHi ? "हिन्दी शॉर्ट" : isHinglish ? "HINGLISH SERIES" : "BATCH SERIES";
  const ctaTitle = isHi ? "अगला वीडियो अभी बनाएँ" : isHinglish ? "Agla video ek line mein banayein" : "Ship your next video today";
  const btn = isHi ? "शुरू करें" : "Make a video";

  return {
    aspect: "16:9",
    language: lang,
    voice: preset.voice,
    captions: true,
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
  const input = process.argv[2];
  if (!input) {
    console.error("Usage: node scripts/batch.js <topics-batch.json>");
    process.exit(2);
  }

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
      const script = makeTopicScript(item, lang, manifest.brand);
      const scriptPath = path.join(batchOut, `${slug}.script.json`);
      fs.writeFileSync(scriptPath, JSON.stringify(script, null, 2), "utf8");

      const packDir = generateUploadPack(script, { slug, brand: manifest.brand });
      for (const aspect of formats) {
        const props = buildPropsForAspect(script, aspect, { slug, brand: manifest.brand });
        const guard = runQualityGuard(props);
        if (!guard.ok) {
          console.error(`✘ Quality Guard failed for ${slug} (${aspect}): ${guard.errors.join("; ")}`);
          process.exit(1);
        }
        const propsFile = path.join(ROOT, "public", "generated", `batch-${slug}-${aspect.replace(":", "x")}.json`);
        fs.writeFileSync(propsFile, JSON.stringify(props, null, 2), "utf8");
        summary.push({ slug, lang, aspect, warnings: guard.warnings.length, pack: path.relative(ROOT, packDir) });
      }
    }
  }

  console.log(`\n📚 Batch completed (${summary.length} format deliverables across ${items.length} topics):`);
  summary.forEach((row) => {
    console.log(`  ✔ ${row.slug.padEnd(32)} ${row.aspect.padEnd(5)} warnings=${row.warnings}  pack=${row.pack}`);
  });
  console.log("");
}
