#!/usr/bin/env node
/**
 * MRB Motion v2 build pipeline
 *   script.json -> (auto setup) -> Quality Guard -> voice + word timings -> props
 *               -> render (16:9 / 9:16 / 1:1) -> loudness -> checks -> upload pack -> open
 */
const fs = require("fs");
const path = require("path");
const { spawn, spawnSync } = require("child_process");
const { ROOT, isWin, q, run, ffmpeg, audioDuration, ensureDeps } = require("./lib");
const { ASPECTS, FLOW_OVERLAP, LANG_PRESETS, computeTotalFrames, loadBrand, resolveImageRef, slugify, validateScript } = require("./schema");
const { runQualityGuard, resolveSfxPath } = require("./quality-guard");
const { generateUploadPack } = require("./upload-pack");
const ui = require("./ui");

const args = process.argv.slice(2);
const flagWithValue = new Set(["--aspect", "--brand"]);
let scriptArg = null;
for (let i = 0; i < args.length; i++) {
  if (flagWithValue.has(args[i])) {
    i++;
    continue;
  }
  if (!args[i].startsWith("--") && !scriptArg) {
    scriptArg = args[i];
  }
}
const getFlag = (name) => {
  const idx = args.indexOf(name);
  return idx !== -1 ? args[idx + 1] : null;
};

const scriptPath = path.resolve(ROOT, scriptArg || "script.json");
const NO_VOICE = args.includes("--no-voice");
const NO_RENDER = args.includes("--no-render");
const NO_OPEN = args.includes("--no-open");
const NO_PACK = args.includes("--no-pack");
const ALL_FORMATS = args.includes("--all-formats");
const SAFE_ZONES = args.includes("--safe-zones");

const fail = (msg) => {
  console.error(`\n✘ ${msg}\n`);
  process.exit(1);
};

// ---------- 1. load + validate ----------
if (!fs.existsSync(scriptPath)) fail(`Script not found: ${scriptPath}`);
let script;
try {
  script = JSON.parse(fs.readFileSync(scriptPath, "utf8"));
} catch (e) {
  fail(`script.json is not valid JSON: ${e.message}`);
}

const val = validateScript(script);
if (val.errors.length) fail("script.json problems:\n  - " + val.errors.join("\n  - "));

const guard = runQualityGuard(script);
if (!guard.ok) fail("Quality Guard problems:\n  - " + guard.errors.join("\n  - "));

const primaryAspect = getFlag("--aspect") || script.aspect || "16:9";
const formats = ALL_FORMATS ? ASPECTS : [primaryAspect];
const fps = 30;
const langPreset = LANG_PRESETS[script.language || "en"] || LANG_PRESETS.en;
const voice = script.voice || langPreset.voice;
const rate = script.rate || "+0%";
const captions = script.captions === true;
const brandArg = getFlag("--brand") || script.brand;
const brand = loadBrand(brandArg);
const t0 = Date.now();
const elapsed = () => `${Math.round((Date.now() - t0) / 1000)}s`;

(async () => {
  ui.banner();
  ui.say(ui.pick(ui.phrases.start));
  console.log("");
  ui.storyboard(script.scenes);
  if (guard.warnings.length) {
    guard.warnings.forEach((w) => ui.note(`⚠ ${w}`));
    console.log("");
  }

  // ---------- 2. auto setup ----------
  ui.say(ui.pick(ui.phrases.deps));
  const deps = ensureDeps((m) => ui.note(m), { needVoice: !NO_VOICE });
  if (deps.error) fail(deps.error);
  const voiceMode = deps.voiceMode;
  const python = deps.python;

  // ---------- 3. voice + timings + sfx + brand + scene assets ----------
  const gen = path.join(ROOT, "public", "generated");
  fs.rmSync(gen, { recursive: true, force: true });
  fs.mkdirSync(gen, { recursive: true });
  fs.mkdirSync(path.join(ROOT, "out"), { recursive: true });

  const copyIntoGen = (srcAbs, outName) => {
    const rel = `generated/${outName}${path.extname(srcAbs)}`;
    fs.copyFileSync(srcAbs, path.join(ROOT, "public", rel));
    return rel;
  };

  const resolvedBrand = { ...brand };
  if (resolvedBrand.logo) {
    const srcLogo = resolveImageRef(resolvedBrand.logo);
    resolvedBrand.logo = srcLogo ? copyIntoGen(srcLogo, "brand-logo") : null;
  }

  const estimateWords = (text, duration) => {
    const toks = text.trim().split(/\s+/).filter(Boolean);
    const total = toks.reduce((a, t) => a + Math.max(2, t.length), 0);
    let t = 0.15;
    const usable = Math.max(0.5, duration - 0.3);
    return toks.map((tok) => {
      const d = (Math.max(2, tok.length) / total) * usable;
      const w = { text: tok, start: +t.toFixed(3), end: +(t + d).toFixed(3) };
      t += d;
      return w;
    });
  };

  console.log("");
  ui.say(NO_VOICE ? "Silent test mode: skipping the voice." : `${ui.pick(ui.phrases.voice)} ${ui.dim("(" + voice + ")")}`);
  const scenes = [];
  script.scenes.forEach((s, i) => {
    const audioRel = `generated/scene-${i}.mp3`;
    const audioAbs = path.join(ROOT, "public", audioRel);
    const spoken = (s.narration || s.title || "").replace(/\{\{|\}\}/g, "").trim();
    let words = [];
    let duration;

    if (NO_VOICE) {
      const wc = spoken.split(/\s+/).filter(Boolean).length || 5;
      duration = Number.isFinite(s.durationInFrames) && s.durationInFrames >= 30
        ? s.durationInFrames / fps
        : Math.max(2.5, wc / 2.6);
      const r = ffmpeg(["-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", String(duration), "-q:a", "9", audioAbs]);
      if (r.status !== 0) fail(`Could not create silent audio:\n${r.stderr}`);
      words = estimateWords(spoken, duration);
    } else {
      const txt = path.join(gen, `scene-${i}.txt`);
      const wjson = path.join(gen, `scene-${i}.words.json`);
      const rawAudioAbs = path.join(gen, `scene-${i}.raw.mp3`);
      fs.writeFileSync(txt, spoken, "utf8");
      const ttsArgs = [
        path.join(__dirname, voiceMode === "node" ? "voice.js" : "voice.py"),
        "--text-file", txt,
        "--voice", voice,
        "--rate", rate,
        "--out-audio", rawAudioAbs,
        "--out-words", wjson,
      ];
      const r = run(voiceMode === "node" ? process.execPath : python, ttsArgs);
      if (r.status !== 0)
        fail(
          `The voice failed on scene ${i + 1}.\n${(r.stderr || "").trim()}\n` +
            "The voice needs an internet connection. Check it and the voice name, then run again."
        );
      const norm = ffmpeg([
        "-y", "-v", "error", "-i", rawAudioAbs,
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=8",
        "-c:a", "libmp3lame", "-q:a", "2", audioAbs,
      ]);
      if (norm.status !== 0 || !fs.existsSync(audioAbs)) {
        fs.copyFileSync(rawAudioAbs, audioAbs);
      }
      fs.rmSync(rawAudioAbs, { force: true });
      duration = audioDuration(audioAbs);
      if (!duration) fail(`Could not read the audio length of scene ${i + 1}.`);
      try {
        words = JSON.parse(fs.readFileSync(wjson, "utf8"));
      } catch {
        words = [];
      }
      if (!words.length) words = estimateWords(spoken, duration);
    }

    let sfxRel = null;
    if (s.sfx) {
      const sfxSrc = resolveSfxPath(s.sfx);
      if (sfxSrc) sfxRel = copyIntoGen(sfxSrc, `sfx-${i}`);
    }

    const durationInFrames =
      Number.isFinite(s.durationInFrames) && s.durationInFrames >= 30
        ? s.durationInFrames
        : Math.max(fps * 2, Math.ceil((duration + 0.6) * fps));
    const { narration, ...visible } = s;

    if (visible.type === "browser" && visible.screenshot) {
      const shotSrc = resolveImageRef(visible.screenshot);
      if (shotSrc) visible.screenshot = copyIntoGen(shotSrc, `browser-shot-${i}`);
    }
    if (visible.type === "assets" && Array.isArray(visible.items)) {
      visible.items = visible.items.map((item, idx) => {
        const imgSrc = resolveImageRef(item.image);
        return imgSrc ? { ...item, image: copyIntoGen(imgSrc, `asset-${i}-${idx}`) } : item;
      });
    }

    scenes.push({ ...visible, sfx: sfxRel, audio: audioRel, words, durationInFrames });
    ui.note(`🎙  scene ${i + 1}/${script.scenes.length} ${ui.green("✔")} ${duration.toFixed(1)}s`);
  });

  // ---------- 4. music ----------
  let music = null;
  if (script.music !== false) {
    const dir = path.join(ROOT, "assets", "music");
    const tracks = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(mp3|wav|m4a)$/i.test(f)) : [];
    if (tracks.length) {
      let wanted = typeof script.music === "string" ? path.basename(script.music) : null;
      if (wanted && !tracks.includes(wanted) && tracks.includes(`${wanted}.mp3`)) wanted = `${wanted}.mp3`;
      const pick = wanted && tracks.includes(wanted) ? wanted : tracks[Math.floor(Math.random() * tracks.length)];
      const ext = path.extname(pick);
      fs.copyFileSync(path.join(dir, pick), path.join(gen, `music${ext}`));
      music = `generated/music${ext}`;
      console.log("");
      ui.say(`${ui.pick(ui.phrases.music)} ${ui.dim("(" + pick + ")")}`);
    }
  }

  // ---------- 5. upload pack ----------
  let packDir = null;
  if (!NO_PACK) {
    packDir = generateUploadPack(script, {
      brand: brandArg,
      slug: slugify(script.scenes[0]?.title || path.basename(scriptPath, ".json")),
    });
    ui.note(`📦 Upload pack -> ${path.relative(ROOT, packDir)}`);
  }

  // ---------- 6. props per format ----------
  const continuousFlow = script.continuousFlow !== false;
  const flowOverlap = Number.isFinite(script.flowOverlap) ? script.flowOverlap : FLOW_OVERLAP;
  const propsByAspect = {};
  formats.forEach((aspect) => {
    const props = {
      aspect,
      fps,
      captions,
      music,
      brand: resolvedBrand,
      showOverlay: script.showOverlay !== false,
      showSafeZones: SAFE_ZONES || Boolean(script.showSafeZones),
      continuousFlow,
      flowOverlap,
      scenes,
    };
    const file = path.join(gen, `props-${aspect.replace(":", "x")}.json`);
    fs.writeFileSync(file, JSON.stringify(props, null, 2));
    propsByAspect[aspect] = file;
  });

  const primaryPropsPath = path.join(gen, "props.json");
  fs.copyFileSync(propsByAspect[primaryAspect] || propsByAspect[formats[0]], primaryPropsPath);
  const totalFrames = computeTotalFrames(scenes, continuousFlow, flowOverlap);
  const totalSec = totalFrames / fps;

  if (NO_RENDER) {
    console.log("");
    ui.say("Prepared. Preview with: npm run studio -- --props=public/generated/props.json");
    process.exit(0);
  }

  // ---------- 7. render + loudness + checks per format ----------
  let openTarget = null;
  for (const aspect of formats) {
    const propsFile = propsByAspect[aspect];
    const tag = aspect.replace(":", "x");
    const outFile = ALL_FORMATS ? path.join(ROOT, "out", `video-${tag}.mp4`) : path.join(ROOT, "out", "video.mp4");
    const rawFile = path.join(ROOT, "out", `video-${tag}.raw.mp4`);

    console.log("");
    ui.say(`${ui.pick(ui.phrases.render)} ${ui.dim(`(${totalSec.toFixed(0)}s video, ${aspect})`)}`);
    const renderArgs = [
      "remotion", "render", "src/index.ts", "Video", q(rawFile),
      q(`--props=${propsFile}`),
      "--log=warn",
    ];
    if (process.env.BROWSER_EXECUTABLE) renderArgs.push(q(`--browser-executable=${process.env.BROWSER_EXECUTABLE}`));

    const result = await new Promise((resolve) => {
      const child = spawn("npx", renderArgs, { cwd: ROOT, shell: isWin });
      let log = "";
      let last = -1;
      const onData = (d) => {
        const s = d.toString();
        log = (log + s).slice(-20000);
        const all = [...s.matchAll(/Rendered (\d+)\/(\d+)/g)];
        if (all.length) {
          const m = all[all.length - 1];
          const pct = Math.floor(((+m[1] / +m[2]) * 100) / 10) * 10;
          if (pct > last) {
            last = pct;
            ui.note(`🎞  ${ui.bar(pct)}`);
          }
        } else if (/Downloading|chrome-headless-shell/i.test(s)) {
          if (last === -1) {
            ui.note("⬇  Downloading the render browser (one time)...");
            last = -0.5;
          }
        }
      };
      child.stdout.on("data", onData);
      child.stderr.on("data", onData);
      child.on("close", (code) => resolve({ code, log }));
      child.on("error", (e) => resolve({ code: 1, log: String(e) }));
    });
    if (result.code !== 0) {
      console.error(result.log.split("\n").slice(-25).join("\n"));
      fail(`The render failed for ${aspect}. The error is shown above.`);
    }

    console.log("");
    ui.say(ui.pick(ui.phrases.loud));
    const ln = ffmpeg([
      "-y", "-i", rawFile,
      "-c:v", "copy",
      "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
      "-c:a", "aac", "-b:a", "192k",
      outFile,
    ]);
    if (ln.status === 0 && fs.existsSync(outFile)) {
      fs.rmSync(rawFile, { force: true });
    } else {
      ui.note("(volume step skipped, using the original mix)");
      fs.renameSync(rawFile, outFile);
    }

    ui.say(ui.pick(ui.phrases.check));
    const chk = spawnSync(process.execPath, [path.join(__dirname, "check.js"), outFile, propsFile], { stdio: "inherit" });
    if (chk.status !== 0) console.log("    ⚠ a check reported a problem (see above)");

    if (aspect === primaryAspect || !openTarget) openTarget = outFile;
  }

  if (ALL_FORMATS && openTarget && fs.existsSync(openTarget)) {
    fs.copyFileSync(openTarget, path.join(ROOT, "out", "video.mp4"));
  }

  // ---------- 8. premiere card ----------
  const finalShow = path.join(ROOT, "out", "video.mp4");
  const mb = fs.existsSync(finalShow) ? (fs.statSync(finalShow).size / 1024 / 1024).toFixed(1) : "0.0";
  console.log("");
  console.log(ui.clay("  ────────────────────────────────────────────"));
  console.log("  " + ui.bold("🍿 NOW SHOWING"));
  console.log(ui.clay("  ────────────────────────────────────────────"));
  console.log(`    file     out/video.mp4  (${mb} MB)`);
  if (ALL_FORMATS) console.log(`    formats  out/video-16x9.mp4, out/video-9x16.mp4, out/video-1x1.mp4`);
  if (packDir) console.log(`    pack     ${path.relative(ROOT, packDir)}/`);
  console.log(`    length   ${totalSec.toFixed(1)}s   format ${formats.join(", ")}   scenes ${scenes.length}`);
  console.log(`    made in  ${elapsed()}`);
  console.log("");
  ui.say(ui.pick(ui.phrases.done));
  console.log("");

  if (!NO_OPEN && openTarget) {
    try {
      if (process.platform === "win32") spawn("explorer.exe", [openTarget], { detached: true, stdio: "ignore" }).unref();
      else if (process.platform === "darwin") spawn("open", [openTarget], { detached: true, stdio: "ignore" }).unref();
      else spawn("xdg-open", [openTarget], { detached: true, stdio: "ignore" }).on("error", () => {}).unref();
    } catch {
      /* opening is a bonus, never an error */
    }
  }
})();
