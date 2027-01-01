#!/usr/bin/env python3
"""Build the B2 word pack from the supplied vocabulary list."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "scripts" / "vocabulary.md"
ENTRY_FILES = [
    ROOT / "scripts" / "b2_entries_1.json",
    ROOT / "scripts" / "b2_entries_2.json",
    ROOT / "scripts" / "b2_entries_3.json",
    ROOT / "scripts" / "b2_entries_4.json",
    ROOT / "scripts" / "b2_entries_5.json",
]
OUT = ROOT / "site" / "content" / "words.json"


def slug(text: str) -> str:
    cleaned = text.lower().replace("'", "").replace("'", "")
    cleaned = re.sub(r"[^a-z0-9]+", "-", cleaned).strip("-")
    return cleaned


def load_sources() -> list[str]:
    return [line[2:].strip() for line in SOURCE.read_text(encoding="utf-8").splitlines() if line.startswith("- ")]


def load_entries() -> list[list[str]]:
    entries: list[list[str]] = []
    for path in ENTRY_FILES:
        entries.extend(json.loads(path.read_text(encoding="utf-8")))
    return entries


def main() -> None:
    sources = load_sources()
    entries = load_entries()
    by_source = {item[0]: item for item in entries}
    missing = [item for item in sources if item not in by_source]
    extra = [item[0] for item in entries if item[0] not in sources]
    if missing or extra or len(entries) != len(sources):
        raise SystemExit(f"Lexicon mismatch. missing={missing} extra={extra}")

    words = []
    seen_ids: set[str] = set()
    for source in sources:
        _, word, pos, definition, example = by_source[source]
        if word.lower() not in example.lower():
            raise SystemExit(f"Example does not contain {word!r}: {example}")
        word_id = slug(word)
        if not word_id or word_id in seen_ids:
            raise SystemExit(f"Bad or duplicate id for {word!r}: {word_id}")
        seen_ids.add(word_id)
        words.append(
            {
                "id": word_id,
                "word": word,
                "source": source,
                "level": "B2",
                "partOfSpeech": pos,
                "definition": definition,
                "example": example,
                "exampleMeaning": f"In this sentence, {word} means: {definition}.",
            }
        )

    payload = {
        "version": "2027-01-01.2",
        "topicId": "b2-vocabulary",
        "words": words,
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(words)} B2 words.")


if __name__ == "__main__":
    main()
