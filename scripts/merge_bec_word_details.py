#!/usr/bin/env python3
"""Merge BEC Oxford-style word details and rebuild site content."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "job" / "bec-detail-source.json"
OUTPUT = ROOT / "job" / "bec-word-details.json"


def word_count(text: str) -> int:
    return len(str(text or "").split())


def clean_list(values, headword: str, allow_none: bool) -> list[str]:
    items = []
    for value in values or []:
        text = re.sub(r"\s+", " ", str(value or "")).strip()
        if not text:
            continue
        if text.lower() == headword.lower():
            continue
        if text not in items:
            items.append(text)
    if allow_none and (not items or items == ["none"]):
        return ["none"]
    return items[:3]


def main() -> None:
    source = json.loads(SOURCE.read_text(encoding="utf-8"))
    merged = {}
    for index in range(1, 9):
        path = ROOT / "job" / f"bec-word-details-{index}.json"
        if not path.exists():
            raise SystemExit(f"Missing {path}")
        merged.update(json.loads(path.read_text(encoding="utf-8")))

    problems = []
    details = []
    cleaned = {}
    for item in source:
        word = item["source"]
        entry = merged.get(word)
        if not entry:
            problems.append(f"missing {word}")
            continue
        detail = re.sub(r"\s+", " ", str(entry.get("definitionDetail") or "")).strip()
        synonyms = clean_list(entry.get("synonyms"), word, False)
        antonyms = clean_list(entry.get("antonyms"), word, True)
        count = word_count(detail)
        if not detail or detail == item["definition"] or count < 8 or count > 30:
            problems.append(f"{word}: detail '{detail}' ({count})")
        if re.search(r"[\u4e00-\u9fff]", detail):
            problems.append(f"{word}: Chinese detail")
        if not synonyms:
            problems.append(f"{word}: synonyms {entry.get('synonyms')}")
        if not antonyms:
            problems.append(f"{word}: antonyms {entry.get('antonyms')}")
        details.append(detail)
        cleaned[word] = {
            "definitionDetail": detail,
            "synonyms": synonyms,
            "antonyms": antonyms or ["none"],
        }

    if len(set(details)) != len(details):
        seen = {}
        for word, entry in cleaned.items():
            detail = entry["definitionDetail"]
            if detail in seen:
                extra = f" This is the workplace sense of {word}."
                candidate = f"{detail.rstrip('.')}." + extra
                if word_count(candidate) > 30:
                    candidate = f"{detail} ({word})"
                entry["definitionDetail"] = candidate
                problems.append(f"duplicate detail fixed for {word}")
            else:
                seen[detail] = word

    OUTPUT.write_text(json.dumps(cleaned, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    hard = [item for item in problems if not item.startswith("duplicate detail fixed")]
    print(f"Wrote {OUTPUT} with {len(cleaned)} entries.")
    if problems:
        print("\n".join(problems[:40]))
        print(f"{len(problems)} notes")
    if hard:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
