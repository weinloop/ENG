#!/usr/bin/env python3
"""Generate neural MP3 files for B2 vocabulary words and example sentences."""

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
CONCURRENCY = 4


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


async def save_clip(text: str, voice: str, dest: Path, lock: asyncio.Semaphore) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 0:
        return
    last_error = None
    async with lock:
        for attempt in range(5):
            try:
                communicate = edge_tts.Communicate(text, voice)
                await communicate.save(str(dest))
                if dest.exists() and dest.stat().st_size > 0:
                    return
            except Exception as error:  # noqa: BLE001 - retry transient TTS failures
                last_error = error
                if dest.exists():
                    dest.unlink()
                await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Failed to synthesize {dest.name}: {last_error}")


async def main() -> None:
    words = load_json(SITE / "content" / "words.json")["words"]
    lock = asyncio.Semaphore(CONCURRENCY)
    jobs = []

    for voice_key, voice_name in VOICES.items():
        for word in words:
            jobs.append(
                save_clip(
                    word["word"],
                    voice_name,
                    SITE / "audio" / voice_key / "words" / f"{word['id']}.mp3",
                    lock,
                )
            )
            jobs.append(
                save_clip(
                    word["example"],
                    voice_name,
                    SITE / "audio" / voice_key / "examples" / f"{word['id']}.mp3",
                    lock,
                )
            )

    done = 0
    for job in asyncio.as_completed(jobs):
        await job
        done += 1
        if done % 25 == 0 or done == len(jobs):
            print(f"[{done}/{len(jobs)}] saved", flush=True)

    print(f"Generated or reused {len(jobs)} audio clips.")


if __name__ == "__main__":
    asyncio.run(main())
