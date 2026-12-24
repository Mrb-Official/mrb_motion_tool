#!/usr/bin/env node
/**
 * Paste-a-link / local-doc converter: turns a URL or Markdown/HTML/text file
 * into a structured MRB Motion v2 script.json using the new scene templates.
 *
 * Usage:
 *   node scripts/from-link.js --file examples/sample-article.md --out public/generated/from-link.json
 *   node scripts/from-link.js --url https://example.com --aspect 9:16 --lang hinglish
 */
const fs = require("fs");
const path = require("path");
const { ROOT, LANG_PRESETS, slugify } = require("./schema");

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(h[1-6]|p|li|div|section|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function parseContent(raw, sourceLabel) {
  const isHtml = /<html|<body|<h1/i.test(raw);
  const codeMatch = raw.match(/```(?:\w+)?\n([\s\S]*?)```/);
  const cleaned = isHtml ? stripHtml(raw) : raw.replace(/```[\s\S]*?```/g, "");
  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const headingLine = lines.find((l) => l.startsWith("# ")) || lines[0] || "Quick Video Summary";
  const title = headingLine.replace(/^#+\s*/, "").slice(0, 58);

  const bullets = lines
    .filter((l) => /^([-*•]|\d+\.)\s+/.test(l))
    .map((l) => l.replace(/^([-*•]|\d+\.)\s+/, "").replace(/\*\*/g, "").slice(0, 70));

  const sentences = lines
    .filter((l) => !l.startsWith("#") && !/^([-*•]|\d+\.)\s+/.test(l))
    .map((l) => l.replace(/\*\*/g, ""));

  const statMatch = cleaned.match(/(\b\d[\d,.]*(?:\+|%|x|k|M)?)\s+([a-zA-Z][a-zA-Z0-9\s-]{2,28})/i);

  return {
    title,
    subtitle: (sentences[0] || `Summary from ${sourceLabel}`).slice(0, 96),
    bullets: bullets.length >= 2 ? bullets.slice(0, 4) : sentences.slice(1, 4).map((s) => s.slice(0, 65)),
    stat: statMatch ? { value: statMatch[1], label: statMatch[2].trim() } : null,
    codeLines: codeMatch
      ? codeMatch[1]
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 5)
          .map((text, idx) => ({ text, kind: idx === 0 ? "prompt" : "code" }))
      : null,
  };
}

function buildScriptFromParsed(parsed, opts = {}) {
  const aspect = opts.aspect || "16:9";
  const language = opts.lang || "en";
  const preset = LANG_PRESETS[language] || LANG_PRESETS.en;

  const scenes = [
    {
      type: "title",
      title: parsed.title,
      narration: `${parsed.title}. ${parsed.subtitle}`,
    },
  ];

  if (parsed.stat) {
    scenes.push({
      type: "stat",
      title: "Key highlight",
      value: parsed.stat.value,
      label: parsed.stat.label,
      narration: `Here is the key number: ${parsed.stat.value} ${parsed.stat.label}.`,
    });
  }

  if (parsed.bullets.length >= 2) {
    scenes.push({
      type: "steps",
      title: "Main takeaways",
      steps: parsed.bullets.slice(0, 3).map((b) => ({ title: b })),
      narration: parsed.bullets.slice(0, 3).join(". ") + ".",
    });
  }

  if (parsed.codeLines && parsed.codeLines.length) {
    scenes.push({
      type: "code",
      title: "Quick setup",
      mode: "terminal",
      lines: parsed.codeLines,
      narration: "Run this command to try it right away.",
    });
  }

  scenes.push({
    type: "phone",
    kicker: "SHARE ANYWHERE",
    title: "Ready for mobile & web",
    phone: {
      variant: "reel",
      screenKicker: aspect === "9:16" ? "9:16 REEL" : "SUMMARY",
      screenTitle: parsed.title,
      screenSubtitle: parsed.subtitle,
      captionLine: parsed.title,
    },
    narration: "Formatted cleanly for desktop, LinkedIn and mobile reels.",
  });

  scenes.push({
    type: "cta",
    title: language === "hi" ? "आज ही आज़माएँ" : "Try it with one line",
    subtitle: "Generated automatically from your link.",
    button: "Make a video",
    narration: "Generated automatically from your link. Try it today.",
  });

  return {
    aspect,
    language,
    voice: preset.voice,
    captions: true,
    scenes,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const getFlag = (name) => {
    const idx = args.indexOf(name);
    return idx !== -1 ? args[idx + 1] : null;
  };

  const fileArg = getFlag("--file");
  const urlArg = getFlag("--url");
  if (!fileArg && !urlArg) {
    console.error("Usage: node scripts/from-link.js (--file <path> | --url <https://...>) [--out <file.json>] [--aspect 16:9|9:16|1:1] [--lang en|hi|hinglish]");
    process.exit(2);
  }

  let raw = "";
  let label = "";
  if (fileArg) {
    const abs = path.resolve(ROOT, fileArg);
    raw = fs.readFileSync(abs, "utf8");
    label = path.basename(abs);
  } else {
    const res = await fetch(urlArg);
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${urlArg}`);
    raw = await res.text();
    label = urlArg;
  }

  const parsed = parseContent(raw, label);
  const script = buildScriptFromParsed(parsed, {
    aspect: getFlag("--aspect") || "16:9",
    lang: getFlag("--lang") || "en",
  });

  const outRel = getFlag("--out") || `public/generated/from-${slugify(parsed.title)}.json`;
  const outAbs = path.resolve(ROOT, outRel);
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  fs.writeFileSync(outAbs, JSON.stringify(script, null, 2), "utf8");
  console.log(`\n🔗 Link-to-script generated: ${path.relative(ROOT, outAbs)} (${script.scenes.length} scenes)\n`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`✘ ${err.message}`);
    process.exit(1);
  });
}

module.exports = { parseContent, buildScriptFromParsed };
