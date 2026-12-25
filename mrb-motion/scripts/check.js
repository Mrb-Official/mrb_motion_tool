#!/usr/bin/env node
// Verifies out/video.mp4: exists, has video + audio, right size (16:9, 9:16, 1:1) and continuous-flow length.
const fs = require("fs");
const path = require("path");
const { ROOT, probe } = require("./lib");
const { FLOW_OVERLAP, computeTotalFrames } = require("./schema");

const file = path.resolve(ROOT, process.argv[2] || "out/video.mp4");
const propsFile = path.resolve(ROOT, process.argv[3] || "public/generated/props.json");

let ok = true;
const line = (pass, msg) => {
  console.log(`        ${pass ? "✔" : "✘"} ${msg}`);
  if (!pass) ok = false;
};

if (!fs.existsSync(file)) {
  line(false, `File not found: ${file}`);
  process.exit(1);
}
const info = probe(file);
if (!info) {
  line(false, "could not read the video file");
  process.exit(1);
}

const v = info.streams.find((s) => s.codec_type === "video");
const a = info.streams.find((s) => s.codec_type === "audio");
const dur = parseFloat(info.format.duration);

line(!!v, v ? `video ${v.width}x${v.height}` : "no video stream");
line(!!a, a ? "audio track present" : "no audio track");

if (fs.existsSync(propsFile)) {
  const p = JSON.parse(fs.readFileSync(propsFile, "utf8"));
  const expected = computeTotalFrames(p.scenes, p.continuousFlow !== false, p.flowOverlap ?? FLOW_OVERLAP) / p.fps;
  const dims = {
    "16:9": [1920, 1080],
    "9:16": [1080, 1920],
    "1:1": [1080, 1080],
  };
  const [w, h] = dims[p.aspect] || [1920, 1080];
  if (v) line(v.width === w && v.height === h, `size matches ${p.aspect}`);
  line(Math.abs(dur - expected) < 0.6, `length ${dur.toFixed(1)}s (expected ${expected.toFixed(1)}s)`);
} else {
  line(dur > 1, `length ${dur.toFixed(1)}s`);
}

process.exit(ok ? 0 : 1);
