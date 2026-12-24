---
description: Make a finished v2.1 video (and Upload Pack) from one line, URL, or topic
argument-hint: [topic or URL]
---

Make a video. Topic or input: $ARGUMENTS

If the input above is empty, make a V2.1 showcase video.

Read `AGENTS.md` and follow it exactly. Use `npm run quick -- --topic "..." --style <product|website|tutorial|promo> --out script.json` (or write `script.json` directly using `browser`, `kinetic`, `assets`, `phone`, `stat`, `steps`, `compare`, `chart`, `code`, `quote`, `title`, `bullets`, `cta`, `motion` fast-stop presets, and `{{highlight}}`), run `npm run video -- script.json` (or `--all-formats`), and report `out/video.mp4` and `out/upload-pack/`.