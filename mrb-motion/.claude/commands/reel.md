---
description: Make a vertical 9:16 reel (and Upload Pack) from one line
argument-hint: [topic]
---

Make a vertical 9:16 reel (`"aspect": "9:16"`). Topic: $ARGUMENTS

If the topic above is empty, make a vertical V2.1 motion graphics demo reel.

Read `AGENTS.md` and follow it exactly. Use `npm run quick -- --topic "..." --style reel --aspect 9:16 --out script.json` (or write `script.json` with `kinetic`, `stat`, `steps`, `browser`, `phone`, fast-stop `motion`, and `{{highlight}}`), run `npm run video -- script.json`, and report `out/video.mp4` and `out/upload-pack/`.