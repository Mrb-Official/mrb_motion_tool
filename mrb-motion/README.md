# MRB Motion v3.1

Type one line in your AI coding tool (`Claude Code`, `Antigravity`, `Gemini CLI`, `Cursor`) or terminal, and get finished, continuous-flow videos (`16:9`, `9:16`, `1:1`) plus a ready-to-post Upload Pack.

This `mrb-motion/` folder is **100% self-contained**: copy/paste this folder alone anywhere and run it as a standalone product.

## 1. Requirements & Setup

Only **Node.js 18+** is required. Everything else (Remotion, bundled ffmpeg fallback, and Node `msedge-tts` neural voiceover) installs automatically on the first run, or upfront with:

```bash
npm run setup
```

## 2. Fastest Way to Show & Run

```bash
# 1. Print all 20 scene types, flow transitions, presets, SFX, music & 9 styles:
npm run quick -- --list

# 2. Build the built-in Hindi Female Ideal Reel (9:16):
npm run ideal

# 3. Generate script.json AND render MP4 + Upload Pack in one line:
npm run quick -- --topic "Launch MRB Motion" --style reel --aspect 9:16 --build
npm run quick -- --topic "AI Workflow" --style ai --flow whip-left --build
npm run quick -- --topic "Founder Deal" --style offer --music promo-beat --build

# 4. Build the V3 showcase or inspect everything in Remotion Studio:
npm run showcase
npm run studio
```

## 3. Signature v3.1 Features

- **Continuous Flow Engine:** Seamless overlapping scene transitions (`curtain` terracotta sweep, `whip-left`, `whip-right`, `crane-up`, `zoom-morph`) enabled by default (`continuousFlow: true`).
- **Horizon-Grounded Mo & Terminal UI:** Spotless `#FFFFFF` canvas, `#E3E0D5` horizon line where Mo runs, hops, and sits atop a live char-by-char typing terminal with animated progress bar (`code`), minimalist `[✓]` checklists (`bullets`), Multi-Format `"trio"` (`16:9` + `9:16` + `1:1`), and the `mrb.motion` pill CTA (`cta`).
- **Node Voiceover + Audio Pack:** Zero Python venv issues — `msedge-tts` runs straight in Node (`en-IN-NeerjaExpressiveNeural`, `hi-IN-SwaraNeural`, Hinglish), mixed with `chiptune-arcade.mp3`, `promo-beat.mp3`, and studio SFX.
