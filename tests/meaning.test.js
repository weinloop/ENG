import test from "node:test";
import assert from "node:assert/strict";
import { buildMeaningQuiz } from "../site/js/meaning.js";

const words = [
  { id: "ransom", word: "ransom", level: "B2", partOfSpeech: "noun", definition: "money paid to free a person or thing that is being held" },
  { id: "audit", word: "audit", level: "B2", partOfSpeech: "noun", definition: "an official examination of accounts, records, or processes" },
  { id: "chaos", word: "chaos", level: "B2", partOfSpeech: "noun", definition: "a state of complete disorder and confusion" },
  { id: "authority", word: "authority", level: "B2", partOfSpeech: "noun", definition: "the power to make decisions, give orders, or approve actions" },
  { id: "elevate", word: "elevate", level: "B2", partOfSpeech: "verb", definition: "to raise someone or something to a higher level or position" },
];

test("a meaning question shows one word and four distinct definitions", () => {
  const quiz = buildMeaningQuiz(words);
  const ransom = quiz.find((item) => item.wordId === "ransom");
  assert.equal(ransom.word, "ransom");
  assert.equal(ransom.options.length, 4);
  assert.equal(new Set(ransom.options).size, 4);
  assert.equal(ransom.answer, "money paid to free a person or thing that is being held");
  assert.equal(ransom.options.includes(ransom.answer), true);
  assert.equal(ransom.reviewId, "q-ransom");
});

test("meaning options do not reuse another word with the same definition", () => {
  const quiz = buildMeaningQuiz([
    ...words,
    { id: "copy", word: "copy", level: "B2", partOfSpeech: "noun", definition: "money paid to free a person or thing that is being held" },
  ]);
  const ransom = quiz.find((item) => item.wordId === "ransom");
  assert.equal(ransom.options.filter((option) => option === ransom.answer).length, 1);
});
