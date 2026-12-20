# MRB Motion v1

Type one line, get a finished video. MRB Motion is a Remotion system that your AI coding tool runs
on your own computer: script, voice, animated scenes, word-timed captions, music, render.

## 1. What you need

Only **Node.js 18+** and **Python 3.10+**. Everything else (the video engine, the voice engine,
ffmpeg) installs itself the first time you make a video.

## 2. Make a video

Open this folder in your AI coding tool (Claude Code, Antigravity, Gemini CLI, Cursor) and type:

```
/video
```

That is all. With no topic you get a motion graphics demo. With a topic, type it after the command:

```
/video why Remotion beats screen recording
/reel 3 tips for better thumbnails        (vertical 9:16)
```

The AI works as "Mo", the director: it writes the script, shows a storyboard, runs the build, and
narrates what is going on in a fun way. It never asks you questions. The video appears at
**`out/video.mp4`** and opens by itself.

In Claude Code, `/video` and `/reel` work out of the box. In other tools, type it as a sentence:
"Read AGENTS.md, then make a video about ...".

The first video takes longer: it installs the engines and downloads a small browser for rendering.
Later videos are faster. Render time depends on your computer (a 40 second video can take 1 to 4 minutes).

## 3. Make a video without an AI tool

```
npm run video -- examples/hello.json
```

Edit `examples/hello.json` (or copy it to `script.json`) to change the words. Options:

| Command | What it does |
|---|---|
| `npm run video -- script.json` | Full build with voice |
| `npm run video -- script.json --no-voice` | Silent test video, works offline |
| `npm run video -- script.json --no-render` | Only prepares audio and timings |
| `npm run studio -- --props=public/generated/props.json` | Preview in Remotion Studio after a build |
| `npm run setup` | Prepare everything now instead of on the first video |
| `npm run check` | Checks `out/video.mp4` |

## What happens inside

```
script.json  ->  voice.py (edge-tts: audio + word timings)
             ->  build.js (scene lengths, music, props.json)
             ->  Remotion render (scenes + captions)
             ->  ffmpeg loudness  ->  check.js  ->  out/video.mp4
```

The AI only writes `script.json`. It never touches the video code, so results look the same in every tool.

## Folder

```
AGENTS.md            the director handbook: the AI tool reads this and does everything
CLAUDE.md GEMINI.md  point to AGENTS.md
.claude/commands/    /video and /reel commands, plus pre-approved safe commands
.cursor/rules/       Cursor rule
script.schema.json   what script.json can contain
examples/            demo.json (motion graphics demo), hello.json, hindi.json (Hindi 9:16)
src/                 Remotion code: scenes/ (Title, Bullets, Cta), components/, theme.ts
scripts/             build.js, voice.py, check.js
assets/music/        background tracks (one is picked at random)
out/                 your finished videos
```

## Scenes in v1

- **title**: kicker, big title, subtitle
- **bullets**: title and 2 to 6 points
- **cta**: title, subtitle, button, with Mo the mascot

## Music

`assets/music/calm-pad.mp3` is a simple synthesized placeholder. Replace it with tracks you have the
rights to use. Any `.mp3`, `.wav` or `.m4a` in that folder works. Use `"music": false` in
`script.json` for no music.

## Voice

Voices come from Microsoft Edge's online text-to-speech through the `edge-tts` package, so voice
generation needs internet. It is an unofficial service and can change. Voice names are in `AGENTS.md`.

## Troubleshooting

- **"Python 3 is not installed"**: install Python 3.10+ from python.org. This is the only manual install.
- **"Voice failed"**: check internet and the voice name. Use `--no-voice` to test the layout.
- **Render fails or is very slow the first time**: Remotion is downloading its browser. Wait, then try again.
- **Text looks plain (fallback font)**: install JetBrains Mono and IBM Plex Sans on your computer for the intended look.
- **Hindi text shows boxes**: install the "Noto Sans Devanagari" font.

## Known limits of v1

3 scene types, one theme, no license key yet, one placeholder music track, no chart or code scenes. Voice needs internet.
