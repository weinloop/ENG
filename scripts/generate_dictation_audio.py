#!/usr/bin/env python3
"""Generate neural MP3 files for daily dictation dialogue lines."""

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
            except Exception as error:  # noqa: BLE001
                last_error = error
                if dest.exists():
                    dest.unlink()
                await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Failed to synthesize {dest.name}: {last_error}")


async def main() -> None:
    packs = json.loads((SITE / "content" / "dictation.json").read_text())["packs"]
    lock = asyncio.Semaphore(CONCURRENCY)
    jobs = []
    for pack in packs:
        for line in pack["lines"]:
            voice = VOICES[line["speaker"]]
            dest = SITE / "audio" / "dictation" / pack["date"] / f"{line['index']}.mp3"
            jobs.append(save_clip(line["text"], voice, dest, lock))
    done = 0
    for job in asyncio.as_completed(jobs):
        await job
        done += 1
        if done % 25 == 0 or done == len(jobs):
            print(f"[{done}/{len(jobs)}] saved", flush=True)
    print(f"Generated or reused {len(jobs)} dictation clips.")


if __name__ == "__main__":
    asyncio.run(main())
