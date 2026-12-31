#!/usr/bin/env python3
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
story_path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "stories/runway.md"
text = story_path.read_text().lower()
words = json.loads((ROOT / "site/content/words.json").read_text())["words"]

IRREG = {
    "arise": ["arise", "arose", "arisen", "arising", "arises"],
    "bend": ["bend", "bent", "bending", "bends"],
    "bind": ["bind", "bound", "binding", "binds"],
    "come": ["come", "came", "coming", "comes"],
    "do": ["do", "did", "done", "doing", "does"],
    "fall": ["fall", "fell", "fallen", "falling", "falls"],
    "find": ["find", "found", "finding", "finds"],
    "fling": ["fling", "flung", "flinging", "flings"],
    "get": ["get", "got", "gotten", "getting", "gets"],
    "give": ["give", "gave", "given", "giving", "gives"],
    "go": ["go", "went", "gone", "going", "goes"],
    "hang": ["hang", "hung", "hanged", "hanging", "hangs"],
    "hold": ["hold", "held", "holding", "holds"],
    "keep": ["keep", "kept", "keeping", "keeps"],
    "lay": ["lay", "laid", "laying", "lays"],
    "make": ["make", "made", "making", "makes"],
    "rise": ["rise", "rose", "risen", "rising", "rises"],
    "say": ["say", "said", "saying", "says"],
    "shrink": ["shrink", "shrank", "shrunk", "shrinking", "shrinks"],
    "spin": ["spin", "spun", "spinning", "spins"],
    "stand": ["stand", "stood", "standing", "stands"],
    "take": ["take", "took", "taken", "taking", "takes"],
    "withdraw": ["withdraw", "withdrew", "withdrawn", "withdrawing", "withdraws"],
    "undertake": ["undertake", "undertook", "undertaken", "undertaking", "undertakes"],
    "bet": ["bet", "betting", "bets"],
    "forecast": ["forecast", "forecasts", "forecasted", "forecasting"],
    "pant": ["pant", "pants", "panted", "panting"],
    "notify": ["notify", "notified", "notifies", "notifying"],
}

PHRASES = {
    "be on good terms with someone": r"\b(?:be|was|were|is|are|been)\s+on good terms with\b",
    "come upon": r"\b(?:come|came|comes|coming)\s+upon\b",
    "bring about": r"\b(?:bring|brings|bringing|brought)\s+about\b",
    "set on someone": r"\b(?:set|sets|setting)\s+on\s+(?:someone|him|her|them|me|a|the)\b",
    "get somewhere": r"\b(?:get|got|gets|getting)\s+somewhere\b",
    "set something back": r"\b(?:set|sets|setting)\s+(?:\w+\s+){0,3}back\b",
    "come to nothing": r"\b(?:come|came|comes|coming)\s+to nothing\b",
    "say to oneself": r"\b(?:say|says|said|saying)\s+to\s+(?:oneself|himself|herself|myself)\b",
    "look round": r"\b(?:look|looks|looked|looking)\s+round\b",
    "stand by someone": r"\b(?:stand|stands|stood|standing)\s+by\s+(?:someone|him|her|them|me|his|the)\b",
    "rise to the occasion": r"\b(?:rise|rises|rose|rising|risen)\s+to the occasion\b",
    "make up for": r"\b(?:make|makes|made|making)\s+up for\b",
    "make up with someone": r"\b(?:make|makes|made|making)\s+up with\b",
    "hold one's ground": r"\b(?:hold|holds|held|holding)\s+(?:one's|his|her|their|my)\s+ground\b",
    "make the most of": r"\b(?:make|makes|made|making)\s+the most of\b",
    "fall back on": r"\b(?:fall|falls|fell|falling|fallen)\s+back on\b",
    "find fault with": r"\b(?:find|finds|found|finding)\s+fault with\b",
    "get over": r"\b(?:get|gets|got|getting)\s+over\b",
    "bring back": r"\b(?:bring|brings|bringing|brought)\s+back\b",
    "take someone out": r"\b(?:take|takes|took|taking|taken)\s+(?:someone|him|her|them|.+?)\s+out\b",
    "stand by something": r"\b(?:stand|stands|stood|standing)\s+by\s+(?:something|the|a|his|her|that|this)\b",
    "hand something down": r"\b(?:hand|hands|handed|handing)\s+(?:\w+\s+){0,3}down\b",
    "check in": r"\b(?:check|checks|checked|checking)\s+in\b",
    "look one's best": r"\b(?:look|looks|looked|looking)\s+(?:one's|his|her|their|my)\s+best\b",
    "come over someone": r"\b(?:come|comes|came|coming)\s+over\s+(?:someone|him|her|them|me)\b",
    "single out": r"\b(?:single|singles|singled|singling)\s+(?:\w+\s+){0,2}out\b",
    "come up": r"\b(?:come|comes|came|coming)\s+up\b",
    "hold on": r"\b(?:hold|holds|held|holding)\s+on\b",
    "get down to business": r"\b(?:get|gets|got|getting)\s+down to business\b",
    "go round": r"\b(?:go|goes|went|going|gone)\s+round\b",
    "hang on": r"\b(?:hang|hangs|hung|hanging)\s+on\b",
    "go on about something": r"\b(?:go|goes|went|going)\s+on about\b",
    "keep away": r"\b(?:keep|keeps|kept|keeping)\s+(?:\w+\s+){0,2}away\b",
    "do away with": r"\b(?:do|does|did|doing|done)\s+away with\b",
    "cast someone aside": r"\b(?:cast|casts|casting)\s+(?:\w+\s+){0,2}aside\b",
    "lay bare": r"\b(?:lay|lays|laid|laying)\s+bare\b",
    "take stock of": r"\b(?:take|takes|took|taking|taken)\s+stock of\b",
    "give something off": r"\b(?:give|gives|gave|giving|given)\s+off\b",
    "take something off": r"\b(?:take|takes|took|taking|taken)\s+(?:\w+\s+){0,3}off\b",
    "make something out": r"\b(?:make|makes|made|making)\s+(?:\w+\s+){0,3}out\b",
    "cut across": r"\b(?:cut|cuts|cutting)\s+across\b",
    "get nowhere": r"\b(?:get|gets|got|getting)\s+nowhere\b",
    "orientate oneself": r"\b(?:orientate|orientates|orientated|orientating)\s+(?:oneself|himself|herself|myself)\b",
    "to one's face": r"\bto\s+(?:one's|his|her|their|my)\s+face\b",
    "at its best": r"\bat its best\b",
    "on no account": r"\bon no account\b",
    "as for": r"\bas for\b",
    "on the air": r"\bon the air\b",
    "in one": r"\bin one\b",
    "on time": r"\bon time\b",
    "hard and fast": r"\bhard and fast\b",
    "come on": r"\b(?:come|comes|came|coming)\s+on\b",
    "set in": r"\b(?:set|sets|setting)\s+in\b",
}


def inflections(word):
    forms = {word}
    forms.update(IRREG.get(word, []))
    forms.update({word + "s", word + "es", word + "ed", word + "d", word + "ing"})
    if word.endswith("e"):
        forms.update({word + "d", word[:-1] + "ing", word + "s"})
    if word.endswith("y") and len(word) > 1 and word[-2] not in "aeiou":
        forms.update({word[:-1] + "ies", word[:-1] + "ied"})
    if len(word) >= 3 and word[-1] not in "aeiouwxy" and word[-2] in "aeiou" and word[-3] not in "aeiou":
        forms.update({word + word[-1] + "ed", word + word[-1] + "ing"})
    extras = {
        "christian": ["christian", "christians"],
        "fahrenheit": ["fahrenheit"],
        "bacterium": ["bacterium", "bacteria"],
        "corps": ["corps"],
        "series": ["series"],
        "pants": ["pants"],
        "focus": ["focus", "focused", "focuses", "focusing"],
    }
    forms.update(extras.get(word, []))
    return forms


missing = []
for item in words:
    key = item["word"].lower()
    if " " in key or "'" in key:
        pat = PHRASES.get(key)
        if not pat or not re.search(pat, text):
            missing.append(item["word"])
    elif not any(re.search(r"\b" + re.escape(form) + r"\b", text) for form in inflections(key)):
        missing.append(item["word"])

print(f"found {len(words) - len(missing)} missing {len(missing)} total {len(words)}")
for word in missing:
    print(word)
