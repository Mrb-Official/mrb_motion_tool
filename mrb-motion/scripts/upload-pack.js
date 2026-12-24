#!/usr/bin/env node
/**
 * Upload Pack generator: builds ready-to-post titles, timestamped description,
 * hashtags, and a plain-white 1280x720 SVG thumbnail in `out/upload-pack/<slug>/`.
 *
 * Usage:
 *   node scripts/upload-pack.js examples/showcase-v2.json [--brand brands/acme-studio.json]
 */
const fs = require("fs");
const path = require("path");
const { ROOT, loadJson, loadBrand, slugify, estimateDurationSec } = require("./schema");

function escXml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtTimestamp(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function generateUploadPack(script, opts = {}) {
  const brand = loadBrand(opts.brand || script.brand);
  const colors = brand.colors || {};
  const bg = colors.bg || "#FFFFFF";
  const panel = colors.panel || "#FFFFFF";
  const line = colors.line || "#E3E0D5";
  const text = colors.text || "#1F1E1D";
  const muted = colors.muted || "#66635A";
  const clay = colors.clay || "#D97757";
  const clayDark = colors.clayDark || "#C15F3C";
  const charcoal = colors.charcoal || "#2B2926";

  const stripBraces = (s) => String(s || "").replace(/\{\{|\}\}/g, "");
  const first = script.scenes[0] || {};
  const mainTitle = stripBraces(first.title || brand.name || "MRB Motion Video");
  const kicker = first.kicker || brand.shortName || "MRB MOTION";
  const slug = slugify(opts.slug || mainTitle);
  const outDir = path.join(ROOT, "out", "upload-pack", slug);
  fs.mkdirSync(outDir, { recursive: true });

  const titles = [
    `YouTube: ${mainTitle} | ${brand.name}`,
    `Reels / Shorts: ${mainTitle} (in ${script.scenes.length} quick scenes)`,
    `LinkedIn: ${mainTitle} — ${first.subtitle || brand.tagline || "Built with one command"}`,
  ].join("\n");
  fs.writeFileSync(path.join(outDir, "title.txt"), titles + "\n", "utf8");

  let cursor = 0;
  const chapters = script.scenes.map((sc) => {
    const lineOut = `${fmtTimestamp(cursor)} ${stripBraces(sc.title)}`;
    cursor += estimateDurationSec(sc);
    return lineOut;
  });
  const description = [
    `# ${mainTitle}`,
    "",
    first.subtitle || brand.tagline || "",
    "",
    "## Chapters",
    ...chapters,
    "",
    `Made with ${brand.name} (${script.aspect || "16:9"} • ${script.language || "en"}).`,
  ]
    .filter((l, idx, arr) => !(l === "" && arr[idx - 1] === ""))
    .join("\n");
  fs.writeFileSync(path.join(outDir, "description.md"), description + "\n", "utf8");

  const lang = script.language || "en";
  const tags = [
    "#MRBMotion",
    "#MotionGraphics",
    "#VideoAutomation",
    "#ContentCreator",
    "#Remotion",
    ...(lang === "hi" || lang === "hinglish"
      ? ["#HindiReels", "#CreatorIndia", "#Hinglish"]
      : ["#CreatorWorkflow", "#AgencyTools"]),
    ...(script.scenes.some((s) => s.type === "phone") ? ["#ReelsTemplates", "#ShortFormVideo"] : []),
  ];
  fs.writeFileSync(path.join(outDir, "hashtags.txt"), tags.join(" ") + "\n", "utf8");

  const words = mainTitle.split(/\s+/);
  const line1 = words.slice(0, 4).join(" ");
  const line2 = words.slice(4, 9).join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <rect width="1280" height="720" fill="${bg}"/>
  <rect x="72" y="72" width="1136" height="576" rx="34" fill="${panel}" stroke="${line}" stroke-width="3"/>
  <rect x="128" y="136" width="18" height="18" rx="4" transform="rotate(45 137 145)" fill="${clay}"/>
  <text x="166" y="153" font-family="JetBrains Mono, monospace" font-weight="800" font-size="24" letter-spacing="4" fill="${clayDark}">${escXml(kicker.toUpperCase())}</text>
  <text x="128" y="290" font-family="JetBrains Mono, monospace" font-weight="800" font-size="74" fill="${text}">${escXml(line1)}</text>
  ${line2 ? `<text x="128" y="382" font-family="JetBrains Mono, monospace" font-weight="800" font-size="74" fill="${clayDark}">${escXml(line2)}</text>` : ""}
  <rect x="128" y="432" width="180" height="9" rx="4.5" fill="${clay}"/>
  <text x="128" y="510" font-family="IBM Plex Sans, sans-serif" font-weight="500" font-size="32" fill="${muted}">${escXml(first.subtitle || brand.tagline || "Ready to post")}</text>
  <rect x="128" y="556" width="248" height="52" rx="14" fill="${charcoal}"/>
  <text x="158" y="590" font-family="JetBrains Mono, monospace" font-weight="700" font-size="22" fill="#FFFFFF">${escXml(brand.shortName || brand.name)}</text>
  <g transform="translate(950, 420) scale(3.2)">
    <g fill="${charcoal}"><rect x="19" y="46" width="4" height="8"/><rect x="26" y="46" width="4" height="8"/><rect x="34" y="46" width="4" height="8"/><rect x="41" y="46" width="4" height="8"/></g>
    <g fill="${clayDark}"><rect x="11" y="33" width="5" height="7"/><rect x="48" y="33" width="5" height="7"/></g>
    <rect x="16" y="24" width="32" height="22" fill="${clay}"/>
    <g fill="${charcoal}"><rect x="24" y="31" width="3" height="7"/><rect x="37" y="31" width="3" height="7"/></g>
    <rect x="16" y="16" width="32" height="8" fill="${charcoal}"/>
    <rect x="16" y="23" width="32" height="3" fill="${charcoal}"/>
  </g>
</svg>
`;
  fs.writeFileSync(path.join(outDir, "thumbnail.svg"), svg, "utf8");

  return outDir;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const input = args.find((a) => !a.startsWith("--"));
  if (!input) {
    console.error("Usage: node scripts/upload-pack.js <script.json> [--brand file.json]");
    process.exit(2);
  }
  const bIdx = args.indexOf("--brand");
  const brand = bIdx !== -1 ? args[bIdx + 1] : null;
  const script = loadJson(path.resolve(ROOT, input));
  const outDir = generateUploadPack(script, {
    brand,
    slug: slugify(path.basename(input, path.extname(input))),
  });
  console.log(`\n📦 Upload Pack generated at: ${path.relative(ROOT, outDir)}`);
  console.log("  - title.txt\n  - description.md\n  - hashtags.txt\n  - thumbnail.svg\n");
}

module.exports = { generateUploadPack };
