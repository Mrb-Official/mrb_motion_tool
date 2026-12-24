#!/usr/bin/env node
/**
 * Quality Guard: checks script/props JSON for text fit, safe zones, timing,
 * asset paths, and optional rendered media streams/loudness.
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { ROOT, loadJson, resolveImageRef, validateScript } = require("./schema");

function resolveSfxPath(sfx) {
  if (!sfx || typeof sfx !== "string") return null;
  const short = path.join(ROOT, "assets", "sfx", sfx.endsWith(".wav") ? sfx : `${sfx}.wav`);
  if (fs.existsSync(short)) return short;
  if (fs.existsSync(path.join(ROOT, "public", sfx))) return path.join(ROOT, "public", sfx);
  if (fs.existsSync(path.resolve(ROOT, sfx))) return path.resolve(ROOT, sfx);
  return null;
}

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
  const captions = doc.captions === true;

  const base = validateScript(doc);
  errors.push(...base.errors);
  warnings.push(...base.warnings);

  const checkAsset = (rel, label) => {
    if (!rel || typeof rel !== "string") return;
    const inPublic = path.join(ROOT, "public", rel);
    const inRoot = path.resolve(ROOT, rel);
    const inMusic = path.join(ROOT, "assets", "music", rel.endsWith(".mp3") ? rel : `${rel}.mp3`);
    const inMusicRaw = path.join(ROOT, "assets", "music", rel);
    if (!fs.existsSync(inPublic) && !fs.existsSync(inRoot) && !fs.existsSync(inMusic) && !fs.existsSync(inMusicRaw)) {
      errors.push(`Missing asset for ${label}: ${rel}`);
    }
  };

  if (typeof doc.music === "string") checkAsset(doc.music, "music");
  if (doc.brand && typeof doc.brand === "object" && doc.brand.logo) {
    checkAsset(doc.brand.logo, "brand.logo");
  } else if (typeof doc.brand === "string") {
    checkAsset(doc.brand, "brand");
  }

  (doc.scenes || []).forEach((s, i) => {
    const at = `scenes[${i}] (${s.type})`;
    if (s.audio) checkAsset(s.audio, `${at}.audio`);
    if (s.sfx && !resolveSfxPath(s.sfx)) {
      errors.push(`Missing SFX asset for ${at}.sfx: ${s.sfx}`);
    }
    if ((s.type === "browser" || s.type === "spotlight") && s.screenshot && !resolveImageRef(s.screenshot)) {
      errors.push(`Missing screenshot for ${at}: ${s.screenshot}`);
    }
    if (s.type === "assets" && Array.isArray(s.items)) {
      s.items.forEach((it, idx) => {
        if (!resolveImageRef(it.image)) {
          errors.push(`Missing asset image for ${at}.items[${idx}]: ${it.image}`);
        }
      });
    }

    if (s.title && s.title.replace(/\{\{|\}\}/g, "").length > 64) {
      warnings.push(`${at}: title exceeds 64 chars (keep short & punchy)`);
    }
    if (s.type === "bullets" && aspect === "9:16" && captions && (s.bullets || []).length > 4) {
      warnings.push(`${at}: >4 bullets in 9:16 with captions enabled risks bottom overlap`);
    }
    if (s.type === "steps" && aspect === "9:16" && (s.steps || []).length > 3) {
      warnings.push(`${at}: >3 steps in 9:16 may feel tight`);
    }
    if (s.type === "alerts" && aspect === "9:16" && (s.toasts || []).length > 3) {
      warnings.push(`${at}: >3 toasts in 9:16 may feel crowded`);
    }
    if (s.type === "prompt" && String(s.query || "").length > 46) {
      warnings.push(`${at}: prompt query exceeds 46 chars and may clip in compact widths`);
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

module.exports = { runQualityGuard, resolveSfxPath };
