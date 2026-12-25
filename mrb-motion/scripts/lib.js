// Shared helpers for the MRB Motion scripts.
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const isWin = process.platform === "win32";

/** Quote a path/arg when a Windows shell is involved. */
const q = (s) => (isWin ? `"${s}"` : s);

const run = (cmd, args, opts = {}) =>
  spawnSync(cmd, args, { encoding: "utf8", shell: false, ...opts });

const runNpx = (args, opts = {}) =>
  spawnSync("npx", args, { encoding: "utf8", shell: isWin, cwd: ROOT, ...opts });

// ---------- ffmpeg / ffprobe: system first, Remotion's bundled copy as fallback ----------
let _sys;
function hasSystemFfmpeg() {
  if (_sys === undefined) {
    _sys = run("ffmpeg", ["-version"]).status === 0 && run("ffprobe", ["-version"]).status === 0;
  }
  return _sys;
}
function ffmpeg(args) {
  if (hasSystemFfmpeg()) return run("ffmpeg", args);
  return runNpx(["remotion", "ffmpeg", ...args.map(q)]);
}
function ffprobe(args) {
  if (hasSystemFfmpeg()) return run("ffprobe", args);
  return runNpx(["remotion", "ffprobe", ...args.map(q)]);
}

function audioDuration(file) {
  const r = ffprobe(["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file]);
  const d = parseFloat((r.stdout || "").trim());
  return Number.isFinite(d) ? d : null;
}

function probe(file) {
  const r = ffprobe(["-v", "error", "-show_streams", "-show_format", "-of", "json", file]);
  if (r.status !== 0) return null;
  try {
    return JSON.parse(r.stdout);
  } catch {
    return null;
  }
}

// ---------- Voice engine: Node.js msedge-tts primary (zero venv issues), Python optional ----------
const venvDir = path.join(ROOT, ".venv");
const venvPy = isWin ? path.join(venvDir, "Scripts", "python.exe") : path.join(venvDir, "bin", "python");
const pyCandidates = isWin ? ["python", "py", "python3"] : ["python3", "python"];

function hasNodeEdgeTts() {
  return fs.existsSync(path.join(ROOT, "node_modules", "msedge-tts"));
}

function canImportEdgeTts(py) {
  return run(py, ["-c", "import edge_tts"]).status === 0;
}

function pythonWithEdgeTts() {
  if (fs.existsSync(venvPy) && canImportEdgeTts(venvPy)) return venvPy;
  for (const c of pyCandidates) {
    if (run(c, ["--version"]).status === 0 && canImportEdgeTts(c)) return c;
  }
  return null;
}

function basePython() {
  for (const c of pyCandidates) {
    const v = run(c, ["--version"]);
    if (v.status === 0 && /Python 3\./.test((v.stdout || "") + (v.stderr || ""))) return c;
  }
  return null;
}

/**
 * Make sure npm packages (Remotion + Node msedge-tts) exist, installing automatically if needed.
 * Uses Node `msedge-tts` by default so Linux/Mac/Windows work with zero Python venv issues.
 */
function ensureDeps(say, opts = {}) {
  const needVoice = opts.needPython !== false && opts.needVoice !== false;
  if (
    !fs.existsSync(path.join(ROOT, "node_modules", "remotion")) ||
    (needVoice && !hasNodeEdgeTts())
  ) {
    say("Installing video & voice engines (first run only, 1-3 minutes)...");
    const r = spawnSync("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error"], {
      cwd: ROOT,
      stdio: "inherit",
      shell: isWin,
    });
    if (r.status !== 0) return { error: "npm install failed. Check your internet connection and run: npm install" };
  }

  if (!needVoice) return { voiceMode: "none", python: null };
  if (hasNodeEdgeTts()) return { voiceMode: "node", python: null };

  // Fallback to Python edge-tts only if node msedge-tts wasn't installed
  let py = pythonWithEdgeTts();
  if (!py) {
    const base = basePython();
    if (!base) return { error: "Could not load msedge-tts or Python 3. Run: npm install" };
    say("Setting up Python fallback voice engine...");
    const req = path.join(ROOT, "requirements.txt");
    run(base, ["-m", "venv", venvDir], { stdio: "inherit" });
    if (fs.existsSync(venvPy)) {
      run(venvPy, ["-m", "pip", "install", "-q", "-r", req], { stdio: "inherit" });
    }
    py = pythonWithEdgeTts();
    if (!py) {
      for (const extra of [["--user"], ["--user", "--break-system-packages"]]) {
        run(base, ["-m", "pip", "install", "-q", ...extra, "-r", req], { stdio: "inherit" });
        py = pythonWithEdgeTts();
        if (py) break;
      }
    }
    if (!py) return { error: "Could not install the voice engine. Run: npm install" };
  }
  return { voiceMode: "python", python: py };
}

module.exports = {
  ROOT,
  isWin,
  q,
  run,
  runNpx,
  ffmpeg,
  ffprobe,
  audioDuration,
  probe,
  ensureDeps,
  hasNodeEdgeTts,
  pythonWithEdgeTts,
  basePython,
  hasSystemFfmpeg,
};
