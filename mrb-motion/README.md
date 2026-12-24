# MRB Motion v2.1

Type one line, get a finished video and upload pack. MRB Motion is a Remotion system that your AI coding tool runs on your own computer: quick script generator, Quality Guard, voice, reusable motion primitives (`BrowserWindow`, `TextHighlighter`, `KineticText`, `SnapBox`), Phone UI, captions, music, SFX, and render in `16:9`, `9:16`, and `1:1`.

## 1. What you need

Only **Node.js 18+** and **Python 3.10+**. Everything else installs itself on the first run.

## 2. Make a video in one command

In your AI coding tool (`Claude Code`, `Antigravity`, `Gemini CLI`, `Cursor`), type `/video <topic>` or `/reel <topic>`.

Or run directly in terminal:

```bash
# Quick generator + build in one step:
npm run quick -- --topic "Launch MRB Motion" --style product --build

# Website demo in true browser viewports (1440x900 desktop & 390x844 mobile):
npm run quick -- --topic "My App" --style website --url https://example.com --build

# See every scene type, motion preset, highlight style, viewport & shorthand:
npm run quick -- --list
```

## 3. CLI commands

| Command | What it does |
|---|---|
| `npm run quick -- --topic "..." --style <product\|reel\|website\|tutorial\|promo> --build` | Generate a complete V2.1 `script.json` and build immediately |
| `npm run quick -- --list` | Show all 14 scenes, motion/highlight/text presets, viewports & shorthands |
| `npm run video -- examples/showcase-v2.json` | Full build: voice + MP4 + loudness + check + Upload Pack |
| `npm run video -- script.json --all-formats` | Render `16:9`, `9:16`, and `1:1` in one run |
| `npm run video -- script.json --brand brands/nova-labs.json` | Switch client colors, logo, and fonts with one file |
| `npm run video -- script.json --no-voice` | Silent test video, works offline |
| `npm run from-link -- --file examples/sample-article.md --out script.json` | Turn a link (`--url`) or file into a V2 `script.json` |
| `npm run batch -- examples/topics-batch.json` | Generate scripts + Upload Packs across topics, languages & formats |
| `npm run guard -- script.json` | Quality Guard: text fit, safe zones, assets & optional `--media` loudness |
| `npm run pack -- script.json` | Generate `out/upload-pack/<slug>/` standalone |
| `npm run studio` | Open Remotion Studio & `Gallery-*` template preview |

## General motion assets & scenes in v2.1

Pure plain white (`#FFFFFF`) canvas with zero gradients and fast-in / direct-stop motion (`whip-up`, `drop-slam`, `whip-left`, `whip-right`, `punch-scale`, `shutter-wipe`):

- **Browser Viewport (`browser`):** Renders any website (`liveUrl` IFrame, `screenshot`, or clean UI) inside real running viewport sizes (`desktop` `1440×900`, `laptop` `1280×720`, `fullhd` `1920×1080`, `mobile` `390×844`) and `compare-viewports` mode.
- **Kinetic Typography & Highlights (`kinetic` + `{{phrase}}`):** `mask-reveal`, `snap-up`, `word-pop`, `typewriter`, `split-slide`, `flip-drop` + inline highlight styles (`marker`, `underline`, `pill`, `box`, `strike`, `bracket`).
- **Assets Grid (`assets`):** Animated sticker/logo cards (`mo-celebrate`, `mo-idea`, `mo-rocket`, `play-badge`, `waveform`, `mrb-lockup`, `nova-brand`).
- **Phone UI (`phone`):** `realistic` hardware phone & `playstore` Duolingo-style frameless cards (`reel`, `chat`, `app`).
- **Core & Data:** `title`, `bullets`, `cta`, `stat`, `stats`, `chart`, `compare`, `steps`, `quote`, `code`.
- **Music & SFX:** `lofi-groove`, `upbeat-pulse`, `warm-pad`, `calm-pad` + `whoosh`, `tap-pop`, `level-up`, `pop`, `chime`.
