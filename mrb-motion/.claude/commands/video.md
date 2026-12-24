---
description: Make a finished v3.0 video (and Upload Pack) from one line, URL, or topic
argument-hint: [topic or URL]
---

Make a video. Topic or input: $ARGUMENTS

If the input above is empty, build the V3 showcase (`npm run showcase`) or generate a V3.0 showcase video.

Read `AGENTS.md` and follow it exactly. Run `npm run quick -- --topic "..." --style <product|website|tutorial|promo|ai|offer|launch|v3> --out script.json` (or write `script.json` directly using any of the 20 scene types, `transition`, `motion`, and `{{highlight}}`), run `npm run video -- script.json` (or `--all-formats`), and report `out/video.mp4` and `out/upload-pack/`.
