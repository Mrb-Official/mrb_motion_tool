#!/usr/bin/env node
/**
 * MRB Motion build pipeline
 *   script.json -> (auto setup) -> voice + word timings -> props -> render -> loudness -> checks -> open
 *
 *   npm run video -- script.json
 *   npm run video -- script.json --no-voice    silent test, works offline
 *   npm run video -- script.json --no-render   only prepare audio + props
 *   npm run video -- script.json --no-open     do not open the video at the end
 */
const fs = require("fs");
const path = require("path");
const { spawn, spawnSync } = require("child_process");
const { ROOT, isWin, q, run, ffmpeg, audioDuration, ensureDeps } = require("./lib");
const ui = require("./ui");

const args = process.argv.slice(2);
const scriptPath = path.resolve(ROOT, args.find((a) => !a.startsWith("--")) || "script.json");
const NO_VOICE = args.includes("--no-voice");
const NO_RENDER = args.includes("--no-render");
const NO_OPEN = args.includes("--no-open");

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

const TYPES = ["title", "bullets", "cta"];
const errors = [];
if (!Array.isArray(script.scenes) || script.scenes.length < 1 || script.scenes.length > 20)
  errors.push("scenes must be an array with 1 to 20 items");
(script.scenes || []).forEach((s, i) => {
  const at = `scenes[${i}]`;
  if (!TYPES.includes(s.type)) errors.push(`${at}.type must be one of ${TYPES.join(", ")}`);
  if (typeof s.narration !== "string" || !s.narration.trim()) errors.push(`${at}.narration is required`);
  if (typeof s.title !== "string" || !s.title.trim()) errors.push(`${at}.title is required`);
  if (s.type === "bullets" && (!Array.isArray(s.bullets) || s.bullets.length < 2 || s.bullets.length > 6))
    errors.push(`${at}.bullets must be an array with 2 to 6 strings`);
});
if (script.aspect && !["16:9", "9:16"].includes(script.aspect)) errors.push('aspect must be "16:9" or "9:16"');
if (errors.length) fail("script.json problems:\n  - " + errors.join("\n  - "));

const aspect = script.aspect || "16:9";
const fps = 30;
const voice = script.voice || "en-IN-NeerjaNeural";
const rate = script.rate || "+0%";
const captions = script.captions !== false;
const t0 = Date.now();
const elapsed = () => `${Math.round((Date.now() - t0) / 1000)}s`;

(async () => {
  ui.banner();
  ui.say(ui.pick(ui.phrases.start));
  console.log("");
  ui.storyboard(script.scenes);

  // ---------- 2. auto setup ----------
  ui.say(ui.pick(ui.phrases.deps));
  const deps = ensureDeps((m) => ui.note(m), { needPython: !NO_VOICE });
  if (deps.error) fail(deps.error);
  const python = deps.python;

  // ---------- 3. voice + timings ----------
  const gen = path.join(ROOT, "public", "generated");
  fs.rmSync(gen, { recursive: true, force: true });
  fs.mkdirSync(gen, { recursive: true });
  fs.mkdirSync(path.join(ROOT, "out"), { recursive: true });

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
    let words = [];
    let duration;

    if (NO_VOICE) {
      const wc = s.narration.trim().split(/\s+/).length;
      duration = Math.max(2.5, wc / 2.6);
      const r = ffmpeg(["-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", String(duration), "-q:a", "9", audioAbs]);
      if (r.status !== 0) fail(`Could not create silent audio:\n${r.stderr}`);
      words = estimateWords(s.narration, duration);
    } else {
      const txt = path.join(gen, `scene-${i}.txt`);
      const wjson = path.join(gen, `scene-${i}.words.json`);
      fs.writeFileSync(txt, s.narration, "utf8");
      const r = run(python, [
        path.join(__dirname, "voice.py"),
        "--text-file", txt,
        "--voice", voice,
        "--rate", rate,
        "--out-audio", audioAbs,
        "--out-words", wjson,
      ]);
      if (r.status !== 0)
        fail(
          `The voice failed on scene ${i + 1}.\n${(r.stderr || "").trim()}\n` +
            "The voice needs an internet connection. Check it and the voice name, then run again."
        );
      duration = audioDuration(audioAbs);
      if (!duration) fail(`Could not read the audio length of scene ${i + 1}.`);
      try {
        words = JSON.parse(fs.readFileSync(wjson, "utf8"));
      } catch {
        words = [];
      }
      if (!words.length) words = estimateWords(s.narration, duration);
    }

    const durationInFrames = Math.max(fps * 2, Math.ceil((duration + 0.6) * fps));
    const { narration, ...visible } = s;
    scenes.push({ ...visible, audio: audioRel, words, durationInFrames });
    ui.note(`🎙  scene ${i + 1}/${script.scenes.length} ${ui.green("✔")} ${duration.toFixed(1)}s`);
  });

  // ---------- 4. music ----------
  let music = null;
  if (script.music !== false) {
    const dir = path.join(ROOT, "assets", "music");
    const tracks = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(mp3|wav|m4a)$/i.test(f)) : [];
    if (tracks.length) {
      const pick =
        typeof script.music === "string" && tracks.includes(script.music)
          ? script.music
          : tracks[Math.floor(Math.random() * tracks.length)];
      const ext = path.extname(pick);
      fs.copyFileSync(path.join(dir, pick), path.join(gen, `music${ext}`));
      music = `generated/music${ext}`;
      console.log("");
      ui.say(`${ui.pick(ui.phrases.music)} ${ui.dim("(" + pick + ")")}`);
    }
  }

  // ---------- 5. props ----------
  const props = { aspect, fps, captions, music, scenes };
  const propsPath = path.join(gen, "props.json");
  fs.writeFileSync(propsPath, JSON.stringify(props, null, 2));
  const totalFrames = scenes.reduce((a, s) => a + s.durationInFrames, 0);
  const totalSec = totalFrames / fps;

  if (NO_RENDER) {
    console.log("");
    ui.say("Prepared. Preview with: npm run studio -- --props=public/generated/props.json");
    process.exit(0);
  }

  // ---------- 6. render ----------
  console.log("");
  ui.say(`${ui.pick(ui.phrases.render)} ${ui.dim(`(${totalSec.toFixed(0)}s video, ${aspect}. The very first render also downloads a browser.)`)}`);
  const outFile = path.join(ROOT, "out", "video.mp4");
  const rawFile = path.join(ROOT, "out", "video.raw.mp4");
  const renderArgs = [
    "remotion", "render", "src/index.ts", "Video", q(rawFile),
    q(`--props=${propsPath}`),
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
    fail("The render failed. The error is shown above.");
  }

  // ---------- 7. loudness ----------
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

  // ---------- 8. checks ----------
  ui.say(ui.pick(ui.phrases.check));
  const chk = spawnSync(process.execPath, [path.join(__dirname, "check.js"), outFile, propsPath], { stdio: "inherit" });

  // ---------- 9. premiere card ----------
  const mb = (fs.statSync(outFile).size / 1024 / 1024).toFixed(1);
  console.log("");
  console.log(ui.clay("  ────────────────────────────────────────────"));
  console.log("  " + ui.bold("🍿 NOW SHOWING"));
  console.log(ui.clay("  ────────────────────────────────────────────"));
  console.log(`    file     out/video.mp4  (${mb} MB)`);
  console.log(`    length   ${totalSec.toFixed(1)}s   format ${aspect}   scenes ${scenes.length}`);
  console.log(`    made in  ${elapsed()}`);
  if (chk.status !== 0) console.log("    ⚠ a check reported a problem (see above)");
  console.log("");
  ui.say(ui.pick(ui.phrases.done));
  console.log("");

  if (!NO_OPEN) {
    try {
      if (process.platform === "win32") spawn("explorer.exe", [outFile], { detached: true, stdio: "ignore" }).unref();
      else if (process.platform === "darwin") spawn("open", [outFile], { detached: true, stdio: "ignore" }).unref();
      else spawn("xdg-open", [outFile], { detached: true, stdio: "ignore" }).on("error", () => {}).unref();
    } catch {
      /* opening is a bonus, never an error */
    }
  }
})();
