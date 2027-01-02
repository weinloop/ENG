#!/usr/bin/env python3
"""Add IPA phonetics to published BEC word entries."""

from __future__ import annotations

import json
import re
from pathlib import Path

import eng_to_ipa as ipa

ROOT = Path(__file__).resolve().parents[1]
BEC_PATH = ROOT / "site" / "content" / "bec.json"
PHONETIC_PATH = ROOT / "job" / "bec-phonetics.json"

TOKEN = re.compile(r"[A-Za-z]+(?:'[A-Za-z]+)?")
SPELLING_ALIASES = {
    "modernisation": "modernization",
    "manoeuvre": "maneuver",
    "specialise": "specialize",
    "jeopardise": "jeopardize",
    "enrol": "enroll",
    "enrolment": "enrollment",
    "socialise": "socialize",
    "favourable": "favorable",
    "fulfil": "fulfill",
    "sb": "somebody",
}
MANUAL_IPA = {
    "franchisor": "ˈfræntʃaɪzə",
    "username": "ˈjuzərˌneɪm",
    "autopay": "ˈɔtoʊˌpeɪ",
    "downmarket": "ˌdaʊnˈmɑrkɪt",
    "rebrand": "riˈbrænd",
    "telesale": "ˈtɛləˌseɪl",
    "inbox": "ˈɪnˌbɑks",
    "liaise": "liˈeɪz",
    "shortlist": "ˈʃɔrtˌlɪst",
    "intranet": "ˈɪntrəˌnɛt",
    "accommodator": "əˈkɑməˌdeɪtər",
    "takeaway": "ˈteɪkəˌweɪ",
    "bioinformatics": "ˌbaɪoʊˌɪnfərˈmætɪks",
    "eurocurrency": "ˈjʊroʊˌkɜrənsi",
    "floatation": "floʊˈteɪʃən",
    "gdp": "ˌdʒi di ˈpi",
    "headhunt": "ˈhɛdˌhʌnt",
    "telework": "ˈtɛləˌwɜrk",
    "advert": "ˈædˌvɜrt",
    "mailshot": "ˈmeɪlˌʃɑt",
    "deskill": "diˈskɪl",
    "systematize": "ˈsɪstəməˌtaɪz",
    "overtrade": "ˌoʊvərˈtreɪd",
    "backhander": "ˈbækˌhændər",
    "helpline": "ˈhɛlpˌlaɪn",
    "chokepoint": "ˈtʃoʊkˌpɔɪnt",
    "prescriptive": "prɪˈskrɪptɪv",
    "subprime": "ˌsʌbˈpraɪm",
    "demotivate": "diˈmoʊtəˌveɪt",
    "ecotourism": "ˈikoʊˌtʊrɪzəm",
    "strongroom": "ˈstrɔŋˌrum",
}


def phonetic_for(word: str) -> str:
    parts = []
    for token in TOKEN.findall(word):
        key = token.lower()
        if key in MANUAL_IPA:
            parts.append(MANUAL_IPA[key])
            continue
        converted = ipa.convert(SPELLING_ALIASES.get(key, token))
        if not converted or converted.endswith("*"):
            converted = MANUAL_IPA.get(key, token)
        parts.append(converted.replace("*", ""))
    joined = " ".join(parts).strip() or word
    return f"/{joined}/"


def main() -> None:
    payload = json.loads(BEC_PATH.read_text(encoding="utf-8"))
    phonetics = {}
    missing = []
    for word in payload["words"]:
        value = phonetic_for(word["word"])
        word["phonetic"] = value
        phonetics[word["word"]] = value
        if value.strip("/") == word["word"]:
            missing.append(word["word"])
    BEC_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    PHONETIC_PATH.write_text(json.dumps(phonetics, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote phonetics for {len(payload['words'])} words.")
    if missing:
        print("Unconverted:", ", ".join(missing[:20]), f"({len(missing)} total)")


if __name__ == "__main__":
    main()
