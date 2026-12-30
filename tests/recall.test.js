import test from "node:test";
import assert from "node:assert/strict";
import { checkRecall, isPhraseItem, phraseItems, recallAnswers } from "../site/js/recall.js";

const words = [
  { id: "ransom", word: "ransom", source: "ransom", partOfSpeech: "noun", definition: "money paid to free someone" },
  { id: "in-time", word: "in time", source: "in time", partOfSpeech: "phrase", definition: "early enough" },
  { id: "bring-about", word: "bring about", source: "bring about", partOfSpeech: "verb", definition: "to make something happen" },
  {
    id: "be-on-good-terms-with-someone",
    word: "be on good terms with someone",
    source: "be on good terms with sb.",
    partOfSpeech: "phrase",
    definition: "to have a friendly relationship",
  },
];

test("phrase practice includes multi-word items and skips single words", () => {
  assert.equal(isPhraseItem(words[0]), false);
  assert.equal(isPhraseItem(words[1]), true);
  assert.equal(isPhraseItem(words[2]), true);
  assert.deepEqual(
    phraseItems(words).map((item) => item.id),
    ["in-time", "bring-about", "be-on-good-terms-with-someone"],
  );
});

test("recall accepts the display word and the source phrase", () => {
  assert.deepEqual(recallAnswers(words[3]), ["be on good terms with someone", "be on good terms with sb."]);
  assert.equal(checkRecall("  Be on good terms with someone. ", words[3]).correct, true);
  assert.equal(checkRecall("be on good terms with sb.", words[3]).correct, true);
  assert.equal(checkRecall("good terms", words[3]).correct, false);
});

test("recall ignores case and extra spaces for a single word", () => {
  assert.equal(checkRecall(" Ransom ", words[0]).correct, true);
  assert.equal(checkRecall("monetary", words[0]).correct, false);
});
