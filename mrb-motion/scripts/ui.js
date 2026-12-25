// Friendly terminal output: Mo narrates what is going on.
const useColor = process.stdout.isTTY || process.env.FORCE_COLOR;
const c = (code, s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : s);
const clay = (s) => c("38;5;173", s);
const dim = (s) => c("2", s);
const bold = (s) => c("1", s);
const green = (s) => c("32", s);

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const say = (msg) => console.log(`${clay("🎬 Mo ▸")} ${msg}`);
const note = (msg) => console.log(`        ${dim(msg)}`);

const bar = (pct, width = 20) => {
  const filled = Math.round((pct / 100) * width);
  return `[${"█".repeat(filled)}${"░".repeat(width - filled)}] ${String(pct).padStart(3)}%`;
};

const banner = () => {
  const lines = [
    "  ╭──────────────────────────────────────╮",
    "  │   ▞▚▞▚▞▚▞▚   MRB MOTION v3           │",
    "  │   ▌ ▐  ▌ ▐   one line, every format  │",
    "  │   ▚▞▚▞▚▞▚▞                           │",
    "  ╰──────────────────────────────────────╯",
  ];
  console.log("\n" + lines.map((l) => clay(l)).join("\n") + "\n");
};

const ICONS = {
  title: "🎞 ",
  bullets: "📋",
  cta: "🚀",
  stat: "🔢",
  stats: "📊",
  quote: "💬",
  steps: "🪜",
  compare: "⚖️ ",
  chart: "📈",
  code: "💻",
  phone: "📱",
  browser: "🌐",
  kinetic: "⚡",
  assets: "🎨",
  spotlight: "🖱 ",
  prompt: "🔍",
  alerts: "🔔",
  offer: "🏷 ",
  roadmap: "🗺 ",
  voice: "🎙 ",
};

const storyboard = (scenes) => {
  console.log(bold("  STORYBOARD"));
  scenes.forEach((s, i) => {
    const icon = ICONS[s.type] || "🎞 ";
    const cleanTitle = String(s.title || "").replace(/\{\{|\}\}/g, "").replace(/\s+/g, " ").trim();
    const title = cleanTitle.length > 46 ? cleanTitle.slice(0, 45) + "…" : cleanTitle;
    console.log(`  ${icon} ${String(i + 1).padStart(2)}. ${s.type.padEnd(9)} ${title}`);
  });
  console.log("");
};

const phrases = {
  start: ["Lights, camera… let's make something good!", "Popcorn ready? Production starts now.", "Clapperboard up. Rolling!"],
  deps: ["Checking my toolbox.", "Making sure I have all my gear."],
  voice: ["Warming up the voice.", "Clearing my throat for the narration.", "Recording the voice-over."],
  music: ["Picking a soft background track.", "Adding a little music."],
  render: ["Painting every frame. Good things take a minute.", "Frames are rolling in. Stretch your legs!", "Animating the scenes now."],
  loud: ["Balancing the volume so it sounds smooth.", "Polishing the sound."],
  check: ["Final quality check.", "Making sure nothing is broken."],
  done: ["That's a wrap! 🎉", "Premiere time! 🍿"],
};

module.exports = { say, note, bar, banner, storyboard, phrases, pick, clay, dim, bold, green };
