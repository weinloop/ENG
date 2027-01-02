#!/usr/bin/env python3
"""Build site/content/bec.json from the BEC dialogue and word sources."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIALOGUES = ROOT / "job" / "bec-dialogues.txt"
WORDS_FULL = ROOT / "job" / "bec-words-full.txt"
DEFINITIONS = ROOT / "job" / "bec-english-definitions.json"
DETAILS = ROOT / "job" / "bec-word-details.json"
PHONETICS = ROOT / "job" / "bec-phonetics.json"
OUTPUT = ROOT / "site" / "content" / "bec.json"

TITLES = {
    "001": "Filling a vacancy",
    "002": "Restructuring the night shift",
    "003": "Reviewing a shortlist",
    "004": "Cover for leave and retirement",
    "005": "A sudden staffing gap",
    "006": "A resignation and a graduate opening",
    "007": "Voluntary redundancy and scarce skills",
    "008": "Induction after rising absenteeism",
    "009": "Overtime and redundant roles",
    "010": "Preparing for a client visit",
    "011": "A deadline at reception",
    "012": "A parcel and a building problem",
    "013": "Cleaning, mail, and a slipped schedule",
    "014": "Materials for a visitor day",
    "015": "A client presentation",
    "016": "Follow-up after a seminar",
    "017": "Messages before a regional summit",
    "018": "Questions after a conference talk",
    "019": "Reporting a conference session",
    "020": "A formal reply to a complaint",
    "021": "Announcing a site change",
    "022": "An annual product promotion",
    "023": "A rebrand and a telesales script",
    "024": "A menswear campaign",
    "025": "Leaflets and a new brand",
    "026": "A product launch and franchise rules",
    "027": "A mixed spring campaign",
    "028": "A retail promotion",
    "029": "A membership drive",
    "030": "A damaged delivery",
    "031": "A defective product",
    "032": "A refund and a difficult caller",
    "033": "The quarterly shareholder pack",
    "034": "Cash, insurance, and a tight budget",
    "035": "Payments, currency, and overheads",
    "036": "Insurance, a mortgage, and a cash gap",
    "037": "Invoices and a possible bailout",
    "038": "Inflation, a bond, and liquidation",
    "039": "A bond issue and unpaid invoices",
    "040": "Expenses, overpayment, and fraud",
    "041": "A cheque, a deficit, and a rumoured bribe",
    "042": "A loan request and overdue arrears",
    "043": "Refinancing and a property title",
    "044": "Closing the month",
    "045": "An investment in market turmoil",
    "046": "A late delivery and frozen stock",
    "047": "A delayed export shipment",
    "048": "Oversupply and dock loading",
    "049": "A parts shortage",
    "050": "Cold storage and a bulk shipment",
    "051": "A machine fault and a safety claim",
    "052": "A slow run and wasted material",
    "053": "A suspect batch",
    "054": "Inspection after a break-in",
    "055": "A line stoppage",
    "056": "A foundry bottleneck",
    "057": "An equipment installation",
    "058": "A late payment and a contract breach",
    "059": "A draft partnership",
    "060": "A tender and legal risk",
    "061": "Leaving an impasse",
    "062": "A stalled dispute",
    "063": "A takeover bid",
    "064": "A multilateral contract",
    "065": "Finalising a client trip",
    "066": "Visas and hotels",
    "067": "An overseas visit",
    "068": "Portal access for a new tenant",
    "069": "A frozen computer",
    "070": "A report pack and access rights",
    "071": "Till software and a backup plan",
    "072": "A software rollout",
    "073": "A peak-season strategy",
    "074": "A board blueprint",
    "075": "A company policy",
    "076": "A slowdown and a milestone",
    "077": "Centralising purchasing",
    "078": "A turnaround plan",
    "079": "A merger offer",
    "080": "Recovery after higher delivery costs",
    "081": "A staff reunion",
    "082": "A noisy office survey",
    "083": "A site incident",
    "084": "A consultancy bill",
    "085": "A software complaint",
    "086": "A trade convention",
    "087": "A new supplier rule",
    "088": "A drop in orders",
    "089": "A hiring freeze",
    "090": "A labour dispute",
    "091": "A transnational contract",
    "092": "A cosmetic relaunch",
    "093": "Office supplies",
    "094": "A software subscription",
    "095": "A delayed project",
    "096": "A patent dispute",
    "097": "A charity sponsorship",
    "098": "A trade stand",
    "099": "A website revamp",
    "100": "A consortium order",
    "101": "A donation and public image",
    "102": "A sports association",
    "103": "A staff poll",
    "104": "A rumour at the front counter",
}


def slug_word(text: str) -> str:
    value = str(text or "").lower().replace("'", "").replace("'", "")
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")


def load_words() -> list[dict]:
    words = []
    for line in WORDS_FULL.read_text(encoding="utf-8").splitlines():
        if "|" not in line or line.startswith("Format") or line.startswith("Count") or line.startswith("BEC"):
            continue
        number, word, meaning = [part.strip() for part in line.split("|", 2)]
        if not number.isdigit():
            continue
        words.append({"n": int(number), "word": word, "meaning": meaning})
    return words


def parse_dialogues() -> list[dict]:
    text = DIALOGUES.read_text(encoding="utf-8")
    blocks = re.split(r"\n={10,}\n", text)
    dialogues = []
    for block in blocks:
        header = re.search(r"^Dialogue (\d+) \| (.+)$", block, re.M)
        if not header:
            continue
        dialogue_id = header.group(1).zfill(3)
        theme = header.group(2).strip()
        scene_match = re.search(r"^Scene: (.+)$", block, re.M)
        target_match = re.search(r"^Target words: (.+)$", block, re.M)
        lines = []
        for raw in block.splitlines():
            spoken = re.match(r"^([AB]): (.+)$", raw)
            if not spoken:
                continue
            speaker = "andrew" if spoken.group(1) == "A" else "emma"
            lines.append(
                {
                    "index": len(lines) + 1,
                    "speaker": speaker,
                    "text": spoken.group(2).strip(),
                    "gloss": "",
                }
            )
        words = [item.strip() for item in (target_match.group(1) if target_match else "").split(",") if item.strip()]
        dialogues.append(
            {
                "id": dialogue_id,
                "theme": theme,
                "title": TITLES[dialogue_id],
                "scene": scene_match.group(1).strip() if scene_match else "",
                "words": words,
                "lines": lines,
            }
        )
    return dialogues


def find_example(word: str, dialogues: list[dict], preferred_id: str | None = None) -> str:
    pattern = re.compile(rf"\b{re.escape(word)}\b", re.I)
    ordered = dialogues
    if preferred_id:
        ordered = [item for item in dialogues if item["id"] == preferred_id] + [
            item for item in dialogues if item["id"] != preferred_id
        ]
    for dialogue in ordered:
        for line in dialogue["lines"]:
            if pattern.search(line["text"]):
                return line["text"]
    stem = word.split()[0]
    loose = re.compile(rf"\b{re.escape(stem)}", re.I)
    for dialogue in ordered:
        for line in dialogue["lines"]:
            if loose.search(line["text"]):
                return line["text"]
    return dialogues[0]["lines"][0]["text"]


def fallback_definition(word: str, meaning: str) -> str:
    sense = re.sub(r"^[a-z]+\.\s*", "", meaning)
    sense = re.split(r"[；;]", sense)[0]
    sense = re.sub(r"【[^】]+】", "", sense).strip(" .…")
    if sense and not re.search(r"[\u4e00-\u9fff]", sense):
        return sense
    return f"a workplace term: {word}"


def main() -> None:
    source_words = load_words()
    dialogues = parse_dialogues()
    definitions = {}
    if DEFINITIONS.exists():
        definitions = json.loads(DEFINITIONS.read_text(encoding="utf-8"))
    details = {}
    if DETAILS.exists():
        details = json.loads(DETAILS.read_text(encoding="utf-8"))
    phonetics = {}
    if PHONETICS.exists():
        phonetics = json.loads(PHONETICS.read_text(encoding="utf-8"))
    word_to_dialogue = {}
    for dialogue in dialogues:
        for word in dialogue["words"]:
            word_to_dialogue.setdefault(word.lower(), dialogue["id"])
    words = []
    for item in source_words:
        word = item["word"]
        extra = definitions.get(word) or {}
        example = extra.get("example") or find_example(word, dialogues, word_to_dialogue.get(word.lower()))
        definition = extra.get("definition") or fallback_definition(word, item["meaning"])
        detail = details.get(word) or {}
        entry = {
            "id": slug_word(word),
            "word": word,
            "source": word,
            "definition": definition,
            "example": example,
        }
        if detail.get("definitionDetail"):
            entry["definitionDetail"] = detail["definitionDetail"]
            entry["synonyms"] = detail.get("synonyms") or []
            entry["antonyms"] = detail.get("antonyms") or ["none"]
        if phonetics.get(word):
            entry["phonetic"] = phonetics[word]
        words.append(entry)
    payload = {
        "version": "2027-01-01.1",
        "words": words,
        "dialogues": dialogues,
    }
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT} with {len(dialogues)} dialogues and {len(words)} words.")


if __name__ == "__main__":
    main()
