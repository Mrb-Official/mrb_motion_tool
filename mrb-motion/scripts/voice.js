#!/usr/bin/env node
/**
 * Generate narration audio and word timings via `msedge-tts` in Node.js (zero Python venv needed).
 * Matches `voice.py` CLI args:
 *   node scripts/voice.js --text-file in.txt --voice hi-IN-SwaraNeural --rate +0% \
 *                         --out-audio scene-0.mp3 --out-words scene-0.words.json
 */
const fs = require("fs");
const path = require("path");
const { MsEdgeTTS, OUTPUT_FORMAT } = require("msedge-tts");

async function main() {
  const args = process.argv.slice(2);
  const getFlag = (name, def = null) => {
    const idx = args.indexOf(name);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : def;
  };

  const textFile = getFlag("--text-file");
  const voice = getFlag("--voice", "en-IN-NeerjaNeural");
  const rate = getFlag("--rate", "+0%");
  const outAudio = getFlag("--out-audio");
  const outWords = getFlag("--out-words");

  if (!textFile || !outAudio || !outWords) {
    console.error("Usage: node scripts/voice.js --text-file <txt> --out-audio <mp3> --out-words <json>");
    process.exit(2);
  }

  const text = fs.readFileSync(textFile, "utf8").trim();
  if (!text) {
    console.error("Empty narration text");
    process.exit(2);
  }

  const tmpDir = fs.mkdtempSync(path.join(path.dirname(outAudio), ".tts-"));
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, {
      wordBoundaryEnabled: true,
      sentenceBoundaryEnabled: false,
    });
    const { audioFilePath, metadataFilePath } = await tts.toFile(tmpDir, text, { rate });
    fs.mkdirSync(path.dirname(outAudio), { recursive: true });
    fs.copyFileSync(audioFilePath, outAudio);

    let words = [];
    if (metadataFilePath && fs.existsSync(metadataFilePath)) {
      const meta = JSON.parse(fs.readFileSync(metadataFilePath, "utf8"));
      const arr = Array.isArray(meta) ? meta : meta.Metadata || [];
      words = arr
        .filter((m) => m.Type === "WordBoundary" && m.Data?.text?.Text)
        .map((m) => {
          const start = m.Data.Offset / 10_000_000;
          const dur = m.Data.Duration / 10_000_000;
          return { text: m.Data.text.Text, start: +start.toFixed(3), end: +(start + dur).toFixed(3) };
        });
    }
    fs.writeFileSync(outWords, JSON.stringify(words), "utf8");
  } finally {
    tts.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(`msedge-tts failed: ${err?.message || err}`);
  process.exit(1);
});
