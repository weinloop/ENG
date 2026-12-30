#!/usr/bin/env python3
"""Generate neural MP3 files for daily spoken sentences and passages."""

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
    packs = json.loads((SITE / "content" / "speaking.json").read_text())["packs"]
    lock = asyncio.Semaphore(CONCURRENCY)
    jobs = []
    for voice_key, voice_name in VOICES.items():
        for pack in packs:
            for index, sentence in enumerate(pack["sentences"], start=1):
                jobs.append(
                    save_clip(
                        sentence,
                        voice_name,
                        SITE / "audio" / voice_key / "speaking" / f"{pack['date']}-s{index}.mp3",
                        lock,
                    )
                )
            jobs.append(
                save_clip(
                    pack["passage"],
                    voice_name,
                    SITE / "audio" / voice_key / "speaking" / f"{pack['date']}-passage.mp3",
                    lock,
                )
            )
    done = 0
    for job in asyncio.as_completed(jobs):
        await job
        done += 1
        if done % 25 == 0 or done == len(jobs):
            print(f"[{done}/{len(jobs)}] saved", flush=True)
    print(f"Generated or reused {len(jobs)} speaking clips.")


if __name__ == "__main__":
    asyncio.run(main())
