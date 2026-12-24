# MRB Motion: project plan

> **AI agents: read this whole file before you do anything.** The rules in section 4 are strict.

## 1. Our goal

MRB Motion is **not a template pack**. Templates are the starting point. The goal is a product that
creators, freelancers and agencies use every week because it saves real time and money:

> Type one line in your AI tool. Get a finished, on-brand video, in every format and language you need,
> ready to post.

## 2. The two folders

| Folder | What it is | Who changes it |
|---|---|---|
| `mrb-motion/` | **The real product** (currently v3.0). Frozen unless approved. | Only when the owner says so, in plain words |
| `preview/` | A safe test area. New templates and files are imported here and viewed in the browser. | The owner drops new files in. The agent may start and test it |

Everything new is built and judged in `preview/` first. Nothing reaches `mrb-motion/` until the owner approves it.

## 3. How we work

1. **Claude (in the chat) creates** new templates and files. This is not the agent's job.
2. The owner **drops them into `preview/`**.
3. The agent **starts the preview** and tests it (see section 4). The owner looks at it in the browser.
4. The owner **decides**: approve, change, or reject.
5. Only after "approved, merge it", the file is moved into `mrb-motion/`, and the version number goes up.

## 4. Rules for the AI agent

**Never touch `mrb-motion/`.** Do not edit, add, delete, rename, reformat or "fix" anything inside it,
not even a typo, unless the owner has written an explicit instruction naming what to change.
"Fix it", "continue" and "go on" are **not** permission.

**Do nothing without approval.** If a step is not listed here and was not asked for, do not do it.
When in doubt, stop and ask one short question.

**Your job here is small and clear:**
- Install what `preview/` needs and **start the browser preview**.
- **Test**: check that every imported template renders, plays and has no errors.
- **Report** in plain words: what works, what is broken, the exact error, and what you suggest.

**You do not:**
- create or redesign templates, scenes, themes, logos or the website (Claude does that in the chat)
- change the content or look of files the owner imported
- delete anything, or overwrite files without asking
- push, publish or upload anything
- add features, "improve" things, or clean up on your own

If a template is broken, **report it and wait**. Do not repair it yourself.

## 5. Product rule: more than templates

Every feature we add must pass this check. If it fails, we do not build it.

- [ ] **Real-life useful:** a freelancer, creator or agency would pay for it, because it saves hours or earns money.
- [ ] **One command:** the user types one line, the agent does the rest. No manual steps.
- [ ] **Works for India first:** Hindi and Hinglish, vertical reels, WhatsApp and Instagram sizes, low-cost tools.
- [ ] **Honest:** it does what the page says. Anything untested is labeled "planned".
- [ ] **Beyond a template:** it gives something a plain template download cannot.

## 6. What we have today (`mrb-motion` v3.0)

- One command: `/video`, `/reel`, `npm run quick -- --topic "..." --style <product|reel|website|tutorial|promo|ai|offer|launch|v3> --build`, or `npm run showcase` (plus `--all-formats` for `16:9`, `9:16`, `1:1`).
- 20 scene types on a plain `#FFFFFF` canvas: `title`, `bullets`, `cta`, `stat`, `stats`, `quote`, `steps`, `compare`, `chart`, `code`, `phone` (`realistic` + `playstore`), `browser` (`1440×900` / `1280×720` / `1920×1080` / `390×844`), `kinetic`, `assets`, **`spotlight`** (`CursorAction` + `ZoomSpotlight`), **`prompt`** (`SearchBarAnim` + `SplitWipe`), **`alerts`** (`ToastStack` + `SpeechBubbles`), **`offer`** (`FlipCounter` + `StampSeal` + `RatingBadge`), **`roadmap`** (`RoadmapTrack` + `CalloutPointer`), and **`voice`** (`VoiceWave` + cues).
- Global scene transitions (`scene.transition`: `slash`, `shutters`, `iris`, `whip`), fast-in/direct-stop motion (`whip-up`, `drop-slam`, `whip-left`, `whip-right`, `punch-scale`, `shutter-wipe`), `TextHighlighter` (`{{phrase}}`), `KineticText`, and `BrowserWindow`.
- Brand kits (`brand.json`, `brands/nova-labs.json`, `brands/acme-studio.json`), stickers & brand SVGs, 9 SFX (`key-tap`, `shutter`, `thud`, `ping`, `whoosh`, `tap-pop`, `level-up`, `pop`, `chime`) & 6 music tracks (`ambient-tech`, `hype-bass`, `lofi-groove`, `upbeat-pulse`, `calm-pad`, `warm-pad`), Quality Guard (`guard`), Upload Pack (`pack`), Paste-a-link (`from-link`), Batch (`batch`), `Showcase-V3*` and `Gallery-*` Studio compositions.
- Voice (`edge-tts`) with word-timed captions, loudness balancing, and output check.
- Mo the mascot, finished brand, and website design (`website-design-final.html`).
- Examples: `showcase-v2.json`, `phone-reel.json`, `topics-batch.json`, `sample-article.md`, `demo.json`, `hello.json`, `hindi.json`.

**Not yet:** license key and updates, real licensed music library, Windows and Mac testing, and end-to-end voice/MP4 render verification in `mrb-motion/`.

## 7. Next: a small template set (needs owner approval)

Small on purpose. Six scene types is enough to cover most videos:

| Scene | Used for |
|---|---|
| `stat` | one big number ("10,000 users") |
| `quote` | testimonial or quote |
| `steps` | numbered how-to steps |
| `compare` | A versus B |
| `chart` | simple bar chart |
| `code` | code or terminal walkthrough |

These get built and viewed in `preview/` first.

## 8. What we need next to the templates

These are the features that make the product more than a template pack. All are **proposals**. The owner chooses and orders them.

| Feature | Why it matters in real life |
|---|---|
| **Brand kit** (`brand.json`: logo, colors, fonts) | An agency makes every client video on-brand with one file |
| **One script, every format** (16:9, 9:16, 1:1) | Post to YouTube, Reels and LinkedIn from one command |
| **Multi-language** (English, Hindi, Hinglish) | One topic becomes three videos for different audiences |
| **Batch mode** (a list of topics becomes many videos) | A month of content in one run |
| **Paste a link, get a video** (blog post, doc, product page) | Turn existing content into video, no writing |
| **Upload pack** (thumbnail, title, description, hashtags) | The video is ready to post, not just ready to watch |
| **Template preview gallery** (the `preview/` idea, shipped to customers) | Buyers see every template before choosing |
| **Quality guard** (text fits, safe zones, audio levels) | No broken videos going to clients |
| **License key and updates** | Protects the product and gives buyers a reason to stay |

## 9. Roadmap

**Now**
- [x] v1.1 starter: one command, 3 scenes, auto setup
- [x] Brand: Mo mascot, website design
- [x] v2.0 merge into `mrb-motion/`: plain `#FFFFFF` template set (`stat`, `stats`, `quote`, `steps`, `compare`, `chart`, `code`, `phone` realistic & playstore), `Gallery-*`, `brand.json`, `16:9` + `9:16` + `1:1`, multi-language, `batch`, `from-link`, `upload-pack`, `quality-guard`
- [ ] Owner runs full voice + MP4 render test on `mrb-motion/` v2.0 and reports any issues

**Later**
- [ ] License key and updates
- [ ] Landing page live, payments, first buyers
- [ ] Hosted version (SaaS), only if downloads sell

## 10. Decisions made

- Name: **MRB Motion**. Mascot: **Mo**. Look: warm white, terracotta, terminal feel.
- Sell a downloadable system first. A hosted version comes later.
- Voice uses `edge-tts`. Music is a placeholder until we have tracks we may use.
- Supported AI tools are **planned**, not promised: Claude Code, Antigravity, Gemini CLI, Cursor.
- The website design and the Mo mascot are final.

## 11. Open questions for the owner

1. Which "beyond templates" feature comes first?
2. Is the small template set in section 7 the right one?
3. What price are we aiming for? : 299