# MRB Motion v3.0

Type one line in your AI coding tool (`Claude Code`, `Antigravity`, `Gemini CLI`, `Cursor`) or terminal, and get finished, on-brand videos (`16:9`, `9:16`, `1:1`) plus a ready-to-post Upload Pack.

This `mrb-motion/` folder is **100% self-contained**: copy/paste this folder alone anywhere and run it as a standalone product.

## 1. Requirements & First-Time Setup

Only **Node.js 18+** and **Python 3.10+** are needed on the machine. Everything else (Remotion, bundled ffmpeg fallback, and Python `edge-tts` inside `.venv/`) installs automatically on the first `npm run video`, or upfront with:

```bash
npm run setup
```

## 2. Fastest Way to Show & Run

```bash
# 1. Print all 20 scene types, motion/transition presets, SFX, music & styles:
npm run quick -- --list

# 2. Generate script.json AND render MP4 + Upload Pack in one command:
npm run quick -- --topic "Launch MRB Motion" --style product --build
npm run quick -- --topic "AI Workflow" --style ai --transition slash --build
npm run quick -- --topic "Founder Deal" --style offer --music hype-bass --build
npm run quick -- --topic "My Website" --style website --url https://example.com --build

# 3. Render the built-in 6-scene V3 showcase MP4:
npm run showcase

# 4. Open Remotion Studio in your browser (shows Video, Showcase-V3*, Gallery-*):
npm run studio
```

## 3. CLI Reference

| Command | What it does |
|---|---|
| `npm run setup` | Optional upfront install of npm + `.venv` voice dependencies |
| `npm run quick -- --list` | Print all 20 scenes, 9 styles, presets, 9 SFX & 6 music tracks |
| `npm run quick -- --topic "..." --style <style> --build` | Fast 1-command script generation + build |
| `npm run showcase` | Build `examples/showcase-v3.json` (all V3 capabilities) |
| `npm run video -- script.json [--all-formats]` | Full pipeline: Quality Guard -> Voice -> Render (`16:9`/`9:16`/`1:1`) -> `-16 LUFS` -> Check -> Upload Pack |
| `npm run video -- script.json --brand brands/nova-labs.json` | Apply client colors, logo, and fonts |
| `npm run video -- script.json --no-voice` | Offline silent render test |
| `npm run from-link -- --file examples/sample-article.md --out script.json` | Convert a URL (`--url`) or file into `script.json` |
| `npm run batch -- examples/topics-batch.json` | Multi-topic, multi-language (`en`, `hi`, `hinglish`), multi-format batch |
| `npm run guard -- script.json [--media out/video.mp4]` | Validate copy length, safe zones, assets & audio peaks |
| `npm run pack -- script.json` | Create thumbnail SVG, titles, chapters & hashtags |
| `npm run studio` | Open visual gallery & timeline preview in browser |

## 4. Built-in v3.0 Assets & 20 Scene Types

Pure `#FFFFFF` canvas, zero gradient bloat, bold titles, fast-in / direct-stop motion (`whip-up`, `drop-slam`, `whip-left`, `whip-right`, `punch-scale`, `shutter-wipe`) and wipe transitions (`slash`, `shutters`, `iris`, `whip`):

- **Interactive & Spotlight:** `spotlight` (animated `CursorAction` + `ZoomSpotlight` + `BrowserWindow`), `browser` (`desktop` `1440×900`, `laptop` `1280×720`, `fullhd` `1920×1080`, `mobile` `390×844`, `compare-viewports`), `phone` (`realistic` + `playstore` Duolingo cards).
- **AI & Motion Widgets:** `prompt` (`SearchBarAnim` + Before/After `SplitWipe`), `alerts` (`ToastStack` + `SpeechBubbles`), `offer` (`FlipCounter` + `StampSeal` + `RatingBadge`), `roadmap` (`RoadmapTrack` + `CalloutPointer` SVG arrows), `voice` (`VoiceWave` + cues).
- **Kinetic & Visuals:** `kinetic` (`mask-reveal`, `snap-up`, `word-pop`, `typewriter`, `split-slide`, `flip-drop`), `assets` (Mo mascot poses & brand SVGs), `TextHighlighter` (`marker`, `underline`, `pill`, `box`, `strike`, `bracket` via `{{word}}`).
- **Core & Data:** `title`, `bullets`, `cta`, `stat`, `stats`, `compare`, `chart`, `steps`, `quote`, `code`.
- **Audio Library (`assets/music/` & `assets/sfx/`):** 6 music tracks (`ambient-tech`, `hype-bass`, `lofi-groove`, `upbeat-pulse`, `warm-pad`, `calm-pad`) + 9 SFX (`key-tap`, `shutter`, `thud`, `ping`, `whoosh`, `tap-pop`, `level-up`, `pop`, `chime`).
