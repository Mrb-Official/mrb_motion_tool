#!/usr/bin/env node
/**
 * Quality Guard: checks script/props JSON for text fit, safe zones, timing,
 * asset paths, and optional rendered media streams/loudness.
 *
 * Usage:
 *   node scripts/quality-guard.js examples/showcase-v2.json
 *   node scripts/quality-guard.js public/generated/props-9x16.json --media out/video.mp4
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { ROOT, loadJson, validateScript } = require("./schema");

function checkMedia(mediaPath) {
  const issues = [];
  const abs = path.resolve(ROOT, mediaPath);
  if (!fs.existsSync(abs)) {
    issues.push(`Media file not found: ${abs}`);
    return issues;
  }
  const probe = spawnSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", abs], {
    encoding: "utf8",
  });
  if (probe.status !== 0) {
    issues.push(`ffprobe failed on ${mediaPath}`);
    return issues;
  }
  const info = JSON.parse(probe.stdout);
  const v = info.streams.find((s) => s.codec_type === "video");
  const a = info.streams.find((s) => s.codec_type === "audio");
  if (!v) issues.push("No video stream found");
  if (!a) issues.push("No audio stream found");
  const vol = spawnSync(
    "ffmpeg",
    ["-i", abs, "-af", "volumedetect", "-f", "null", process.platform === "win32" ? "NUL" : "/dev/null"],
    { encoding: "utf8" }
  );
  const m = (vol.stderr || "").match(/max_volume:\s*(-?[0-9.]+)\s*dB/);
  if (m && parseFloat(m[1]) > -0.2) {
    issues.push(`Audio peak near clipping (${m[1]} dB)`);
  }
  return issues;
}

function runQualityGuard(doc, opts = {}) {
  const errors = [];
  const warnings = [];
  const aspect = doc.aspect || "16:9";
  const captions = doc.captions !== false;

  const base = validateScript(doc);
  errors.push(...base.errors);
  warnings.push(...base.warnings);

  const checkPublicAsset = (rel, label) => {
    if (!rel || typeof rel !== "string") return;
    const abs = path.join(ROOT, "public", rel);
    if (!fs.existsSync(abs)) {
      errors.push(`Missing public asset for ${label}: public/${rel}`);
    }
  };

  if (typeof doc.music === "string") checkPublicAsset(doc.music, "music");
  if (doc.brand && typeof doc.brand === "object" && doc.brand.logo) {
    checkPublicAsset(doc.brand.logo, "brand.logo");
  }

  (doc.scenes || []).forEach((s, i) => {
    const at = `scenes[${i}] (${s.type})`;
    if (s.audio) checkPublicAsset(s.audio, `${at}.audio`);
    if (s.sfx) checkPublicAsset(s.sfx, `${at}.sfx`);

    if (s.title && s.title.length > 64) {
      warnings.push(`${at}: title is ${s.title.length} chars (keep <= 64 to avoid wrapping)`);
    }
    if (s.type === "bullets" && aspect === "9:16" && captions && (s.bullets || []).length > 4) {
      warnings.push(`${at}: >4 bullets in 9:16 with captions enabled risks bottom safe-zone overlap`);
    }
    if (s.type === "steps" && aspect === "9:16" && (s.steps || []).length > 3) {
      warnings.push(`${at}: >3 steps in 9:16 may feel tight above caption safe zone`);
    }
    if (s.type === "chart" && (s.bars || []).some((b) => String(b.label).length > 16)) {
      warnings.push(`${at}: long chart bar label (>16 chars) may wrap`);
    }
    if (s.type === "code" && (s.lines || []).some((l) => String(l.text).length > 56)) {
      warnings.push(`${at}: code line exceeds 56 chars and may wrap on 9:16/1:1`);
    }
    if (s.type === "quote" && (s.quote || "").length > 120) {
      warnings.push(`${at}: quote >120 chars may crowd Mo mascot`);
    }
    if (Array.isArray(s.words) && s.words.length && s.durationInFrames) {
      const sec = s.durationInFrames / (doc.fps || 30);
      const wps = s.words.length / Math.max(0.5, sec);
      if (wps > 4.2) {
        warnings.push(`${at}: narration speed is fast (${wps.toFixed(1)} words/s)`);
      }
    }
  });

  if (opts.media) {
    errors.push(...checkMedia(opts.media));
  }

  return { ok: errors.length === 0, errors, warnings };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const target = args.find((a) => !a.startsWith("--"));
  if (!target) {
    console.error("Usage: node scripts/quality-guard.js <script-or-props.json> [--media <video.mp4>]");
    process.exit(2);
  }
  const mediaIdx = args.indexOf("--media");
  const media = mediaIdx !== -1 ? args[mediaIdx + 1] : null;
  const doc = loadJson(path.resolve(ROOT, target));
  const res = runQualityGuard(doc, { media });

  console.log(`\n🛡 Quality Guard: ${target} (${doc.aspect || "16:9"})`);
  if (res.warnings.length) {
    console.log("  Warnings:");
    res.warnings.forEach((w) => console.log(`    ⚠ ${w}`));
  }
  if (res.errors.length) {
    console.log("  Errors:");
    res.errors.forEach((e) => console.log(`    ✘ ${e}`));
    process.exit(1);
  }
  console.log(`  ✔ Passed (${res.warnings.length} warnings, 0 errors)\n`);
}

module.exports = { runQualityGuard };
