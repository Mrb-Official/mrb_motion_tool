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

// ---------- Python (a private .venv is created automatically) ----------
const venvDir = path.join(ROOT, ".venv");
const venvPy = isWin ? path.join(venvDir, "Scripts", "python.exe") : path.join(venvDir, "bin", "python");
const pyCandidates = isWin ? ["python", "py", "python3"] : ["python3", "python"];

function canImportEdgeTts(py) {
  return run(py, ["-c", "import edge_tts"]).status === 0;
}

/** A python that already has edge-tts, or null. */
function pythonWithEdgeTts() {
  if (fs.existsSync(venvPy) && canImportEdgeTts(venvPy)) return venvPy;
  for (const c of pyCandidates) {
    if (run(c, ["--version"]).status === 0 && canImportEdgeTts(c)) return c;
  }
  return null;
}

/** Any working Python 3, or null. */
function basePython() {
  for (const c of pyCandidates) {
    const v = run(c, ["--version"]);
    if (v.status === 0 && /Python 3\./.test((v.stdout || "") + (v.stderr || ""))) return c;
  }
  return null;
}

/**
 * Make sure npm packages and a Python with edge-tts exist, installing them if needed.
 * `say(msg)` receives short progress messages. Returns { python } (python may be null).
 */
function ensureDeps(say, opts = {}) {
  const needPython = opts.needPython !== false;
  if (!fs.existsSync(path.join(ROOT, "node_modules", "remotion"))) {
    say("Installing the video engine (first run only, 1-3 minutes)...");
    const r = spawnSync("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error"], {
      cwd: ROOT,
      stdio: "inherit",
      shell: isWin,
    });
    if (r.status !== 0) return { error: "npm install failed. Check your internet connection and run: npm install" };
  }

  if (!needPython) return { python: null };

  let py = pythonWithEdgeTts();
  if (!py) {
    const base = basePython();
    if (!base) return { error: "Python 3 is not installed. Install Python 3.10+ from python.org, then run again." };
    say("Setting up the voice engine (first run only)...");
    const req = path.join(ROOT, "requirements.txt");
    run(base, ["-m", "venv", venvDir], { stdio: "inherit" });
    if (fs.existsSync(venvPy)) {
      run(venvPy, ["-m", "pip", "install", "-q", "-r", req], { stdio: "inherit" });
    }
    py = pythonWithEdgeTts();
    if (!py) {
      // venv not available (some Linux installs): fall back to a user install
      for (const extra of [["--user"], ["--user", "--break-system-packages"]]) {
        run(base, ["-m", "pip", "install", "-q", ...extra, "-r", req], { stdio: "inherit" });
        py = pythonWithEdgeTts();
        if (py) break;
      }
    }
    if (!py) return { error: "Could not install the voice engine. Run: pip install -r requirements.txt" };
  }
  return { python: py };
}

module.exports = {
  ROOT, isWin, q, run, runNpx, ffmpeg, ffprobe, audioDuration, probe,
  ensureDeps, pythonWithEdgeTts, basePython, hasSystemFfmpeg,
};
