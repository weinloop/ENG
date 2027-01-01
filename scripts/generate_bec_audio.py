#!/usr/bin/env python3
"""Generate neural MP3 files for BEC words and dialogue lines."""

from __future__ import annotations

import asyncio
import json
import shutil
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
VOICES = {
    "andrew": "en-US-AndrewNeural",
    "emma": "en-US-EmmaNeural",
}
CONCURRENCY = 6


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


def reuse_existing_word(voice_key: str, word_id: str, dest: Path) -> bool:
    source = SITE / "audio" / voice_key / "words" / f"{word_id}.mp3"
    if dest.exists() and dest.stat().st_size > 0:
        return True
    if source.exists() and source.stat().st_size > 0 and source != dest:
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, dest)
        return True
    return False


async def main() -> None:
    payload = json.loads((SITE / "content" / "bec.json").read_text(encoding="utf-8"))
    lock = asyncio.Semaphore(CONCURRENCY)
    jobs = []

    for voice_key, voice_name in VOICES.items():
        for word in payload["words"]:
            dest = SITE / "audio" / voice_key / "words" / f"{word['id']}.mp3"
            if not reuse_existing_word(voice_key, word["id"], dest):
                jobs.append(save_clip(word["word"], voice_name, dest, lock))
            example_dest = SITE / "audio" / "bec" / "examples" / voice_key / f"{word['id']}.mp3"
            if not (example_dest.exists() and example_dest.stat().st_size > 0):
                jobs.append(save_clip(word["example"], voice_name, example_dest, lock))

    for dialogue in payload["dialogues"]:
        for line in dialogue["lines"]:
            dest = SITE / "audio" / "bec" / "dictation" / dialogue["id"] / f"{line['index']}.mp3"
            jobs.append(save_clip(line["text"], VOICES[line["speaker"]], dest, lock))

    print(f"Queued {len(jobs)} clips.", flush=True)
    done = 0
    for job in asyncio.as_completed(jobs):
        await job
        done += 1
        if done % 25 == 0 or done == len(jobs):
            print(f"[{done}/{len(jobs)}] saved", flush=True)
    print(f"Generated or reused {len(jobs)} BEC clips.")


if __name__ == "__main__":
    asyncio.run(main())
