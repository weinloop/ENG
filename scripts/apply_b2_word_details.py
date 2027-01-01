#!/usr/bin/env python3
"""Merge Oxford-style Speak details into the B2 word list."""

import json
from pathlib import Path

from b2_word_details import DETAILS

ROOT = Path(__file__).resolve().parents[1]
WORDS_PATH = ROOT / "site/content/words.json"
NORTH_HARBOUR_PATH = ROOT / "site/content/north-harbour.json"

# B2 senses that differ from the North Harbour travel meanings.
SENSE_OVERRIDES = {"crash", "look-round", "rescue", "paddle", "artery", "transit"}


def word_count(text):
    return len(str(text).split())


def main():
    payload = json.loads(WORDS_PATH.read_text())
    north = {item["id"]: item for item in json.loads(NORTH_HARBOUR_PATH.read_text())["words"]}
    missing = []
    problems = []
    details = []

    for word in payload["words"]:
        entry = DETAILS.get(word["source"])
        if entry is None and word["id"] in north and word["id"] not in SENSE_OVERRIDES:
            source = north[word["id"]]
            entry = {
                "definitionDetail": source["definitionDetail"],
                "synonyms": source["synonyms"],
                "antonyms": source["antonyms"],
            }
        if entry is None:
            missing.append(word["source"])
            continue

        detail = entry["definitionDetail"].strip()
        count = word_count(detail)
        if not detail or detail == word["definition"] or count < 8 or count > 30:
            problems.append(f"{word['source']}: detail '{detail}' ({count})")
        if not entry["synonyms"] or not (1 <= len(entry["synonyms"]) <= 3):
            problems.append(f"{word['source']}: synonyms {entry['synonyms']}")
        if any(item.lower() == word["word"].lower() for item in entry["synonyms"]):
            problems.append(f"{word['source']}: synonym repeats the word")
        if not entry["antonyms"] or not (1 <= len(entry["antonyms"]) <= 3):
            problems.append(f"{word['source']}: antonyms {entry['antonyms']}")
        if "none" in entry["antonyms"] and entry["antonyms"] != ["none"]:
            problems.append(f"{word['source']}: mixed none antonyms")
        details.append(detail)

        word["definitionDetail"] = detail
        word["synonyms"] = entry["synonyms"]
        word["antonyms"] = entry["antonyms"]

    if missing:
        raise SystemExit("Missing details: " + ", ".join(missing))
    if problems:
        raise SystemExit("Invalid details:\n" + "\n".join(problems))
    if len(set(details)) != len(details):
        seen = {}
        dupes = []
        for word, detail in zip(payload["words"], details):
            if detail in seen:
                dupes.append(f"{seen[detail]} / {word['source']}: {detail}")
            else:
                seen[detail] = word["source"]
        raise SystemExit("Duplicate details:\n" + "\n".join(dupes))

    payload["version"] = "2027-01-01.2"
    WORDS_PATH.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n")
    print(f"Updated {len(payload['words'])} words")


if __name__ == "__main__":
    main()
