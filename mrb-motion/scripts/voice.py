"""Generate narration audio and word timings with edge-tts.

Usage:
  python voice.py --text-file in.txt --voice en-IN-NeerjaNeural --rate +0% \
                  --out-audio scene-0.mp3 --out-words scene-0.words.json
"""
import argparse
import asyncio
import json
import sys


async def run(text, voice, rate, out_audio, out_words):
    import edge_tts

    communicate = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(out_audio, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 10_000_000
                end = (chunk["offset"] + chunk["duration"]) / 10_000_000
                words.append({"text": chunk["text"], "start": round(start, 3), "end": round(end, 3)})
    with open(out_words, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--text-file", required=True)
    ap.add_argument("--voice", default="en-IN-NeerjaNeural")
    ap.add_argument("--rate", default="+0%")
    ap.add_argument("--out-audio", required=True)
    ap.add_argument("--out-words", required=True)
    a = ap.parse_args()

    with open(a.text_file, "r", encoding="utf-8") as f:
        text = f.read().strip()
    if not text:
        print("Empty narration text", file=sys.stderr)
        sys.exit(2)

    try:
        asyncio.run(run(text, a.voice, a.rate, a.out_audio, a.out_words))
    except Exception as e:  # network down, bad voice name, etc.
        print(f"edge-tts failed: {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
