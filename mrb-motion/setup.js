#!/usr/bin/env node
// Optional: prepares everything now instead of on the first video. `npm run video` also does this automatically.
const { ensureDeps } = require("./scripts/lib");
const ui = require("./scripts/ui");

const major = parseInt(process.versions.node.split(".")[0], 10);
console.log("");
ui.say("Checking and preparing everything...");
if (major < 18) {
  console.error(`\n✘ Node.js ${process.versions.node} is too old. Install Node.js 18 or newer from nodejs.org.\n`);
  process.exit(1);
}
const r = ensureDeps((m) => ui.note(m));
if (r.error) {
  console.error(`\n✘ ${r.error}\n`);
  process.exit(1);
}
console.log("");
console.log(`  ✔ Node.js ${process.versions.node}`);
console.log("  ✔ video engine installed");
console.log(`  ✔ voice engine ready (${r.voiceMode === "node" ? "Node msedge-tts" : r.python})`);
console.log("");
ui.say("All set! In your AI tool, just type /video");
console.log("");
