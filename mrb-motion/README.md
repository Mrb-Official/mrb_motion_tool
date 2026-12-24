# MRB Motion v2

Type one line, get a finished video and upload pack. MRB Motion is a Remotion system that your AI coding tool runs on your own computer: script, Quality Guard, voice, animated scenes, Phone UI, captions, music, SFX, and render in `16:9`, `9:16`, and `1:1`.

## 1. What you need

Only **Node.js 18+** and **Python 3.10+**. Everything else (the video engine, the voice engine, ffmpeg) installs itself the first time you make a video.

## 2. Make a video with an AI tool

Open this folder in your AI coding tool (`Claude Code`, `Antigravity`, `Gemini CLI`, `Cursor`) and type:

```
/video
```

Or specify a topic, format, or link:

```
/video why Remotion beats screen recording
/reel 3 tips for better thumbnails        (vertical 9:16)
```

In tools without slash commands, type:
`"Read AGENTS.md, then make a video about ..."`

## 3. CLI commands (without an AI tool)

| Command | What it does |
|---|---|
| `npm run video -- examples/showcase-v2.json` | Full build: voice + MP4 + loudness + check + Upload Pack |
| `npm run video -- examples/showcase-v2.json --all-formats` | Render `16:9`, `9:16`, and `1:1` in one run |
| `npm run video -- examples/showcase-v2.json --brand brands/acme-studio.json` | Switch client colors, logo, and fonts with one file |
| `npm run video -- script.json --no-voice` | Silent test video, works offline |
| `npm run video -- script.json --no-render` | Prepare audio, props, and Upload Pack only |
| `npm run from-link -- --file examples/sample-article.md --out script.json` | Turn a link (`--url`) or file into a V2 `script.json` |
| `npm run batch -- examples/topics-batch.json` | Generate scripts + Upload Packs across topics, languages, and formats (add `--render` for MP4s) |
| `npm run guard -- script.json` | Quality Guard: check text fit, safe zones, assets, and optional `--media` loudness |
| `npm run pack -- script.json` | Generate `out/upload-pack/<slug>/` (`title.txt`, `description.md`, `hashtags.txt`, `thumbnail.svg`) |
| `npm run studio` | Open Remotion Studio & `Gallery-*` template preview |
| `npm run setup` | Pre-install dependencies before your first video |
| `npm run check` | Verify `out/video.mp4` streams, resolution, and length |

## Scenes & Phone UI in v2

Pure plain white (`#FFFFFF`) canvas with zero gradients and minimal big-title motion graphics:

- **Core:** `title`, `bullets`, `cta` (with Mo mascot)
- **Data & Storytelling:** `stat` (single hero figure + SVG gauge), `stats` (2–3 metric grid), `chart` (vertical/horizontal bars), `compare` (A vs B), `steps` (numbered workflow), `quote`, `code` (terminal/code walkthrough)
- **Phone UI (`phone`):**
  - `frameStyle: "realistic"` — flagship metallic hardware phone with Dynamic Island & screen UI (`reel`, `chat`, `app`)
  - `frameStyle: "playstore"` — frameless Duolingo Play Store style cards with tactile tiles & Mo mascot (no phone body)

## Folder layout

```
AGENTS.md            AI director handbook (when & how to use every scene, tool & workflow)
CLAUDE.md GEMINI.md  Pointers to AGENTS.md
.claude/ .cursor/    Slash commands (/video, /reel) and Cursor rules
script.schema.json   V2 script schema (all 11 scene types, formats, brand, SFX)
brand.json           Default MRB Motion brand kit (plain white, terracotta, charcoal)
brands/              Client brand kits (e.g. acme-studio.json)
assets/              brand/, music/ (calm-pad.mp3, warm-pad.mp3), sfx/ (pop.wav, chime.wav)
examples/            showcase-v2.json, phone-reel.json, topics-batch.json, sample-article.md, demo.json, hello.json, hindi.json
src/                 Remotion code: Video.tsx, Root.tsx, scenes/, components/, theme.ts, types.ts
scripts/             build.js, schema.js, quality-guard.js, upload-pack.js, from-link.js, batch.js, check.js, voice.py
out/                 Rendered MP4s and out/upload-pack/<slug>/
```

## Notes

- Voices use Microsoft Edge TTS (`edge-tts`), which requires internet (`--no-voice` works offline).
- Music & SFX are locally synthesized placeholders until replaced with licensed tracks in `assets/music/` and `assets/sfx/`.
- License key, payments, and hosted SaaS are not included (planned for a future release).
