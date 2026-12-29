#!/usr/bin/env python3
"""Generate neural MP3 files for words, quiz sentences, and dictation sentences."""

from __future__ import annotations

import asyncio
import json
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
VOICES = {
    "andrew": "en-US-AndrewNeural",
    "emma": "en-US-EmmaNeural",
}


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


async def save_clip(text: str, voice: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 0:
        return
    last_error = None
    for attempt in range(4):
        try:
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(str(dest))
            if dest.exists() and dest.stat().st_size > 0:
                return
        except Exception as error:  # noqa: BLE001 - retry transient TTS failures
            last_error = error
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Failed to synthesize {dest.name}: {last_error}")


async def main() -> None:
    words = load_json(SITE / "content" / "words.json")["words"]
    lesson = load_json(SITE / "content" / "lessons" / "tuesday-operations.json")
    jobs = []

    for voice_key, voice_name in VOICES.items():
        for word in words:
            jobs.append(
                save_clip(
                    word["word"],
                    voice_name,
                    SITE / "audio" / voice_key / "words" / f"{word['id']}.mp3",
                )
            )
            jobs.append(
                save_clip(
                    word["example"],
                    voice_name,
                    SITE / "audio" / voice_key / "examples" / f"{word['id']}.mp3",
                )
            )
        for sentence in lesson["sentences"]:
            jobs.append(
                save_clip(
                    sentence["text"],
                    voice_name,
                    SITE / "audio" / voice_key / "lessons" / lesson["id"] / f"{sentence['index']:02d}.mp3",
                )
            )

    for index, job in enumerate(jobs, start=1):
        await job
        print(f"[{index}/{len(jobs)}] saved")

    print(f"Generated or reused {len(jobs)} audio clips.")


if __name__ == "__main__":
    asyncio.run(main())
