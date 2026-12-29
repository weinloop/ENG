import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const words = JSON.parse(readFileSync(new URL("../site/content/words.json", import.meta.url))).words;
const lesson = JSON.parse(readFileSync(new URL("../site/content/lessons/tuesday-operations.json", import.meta.url)));
const quiz = JSON.parse(readFileSync(new URL("../site/content/vocabulary.json", import.meta.url))).questions;

const required = [
  "denomination",
  "cardinal",
  "recruit",
  "aspire",
  "ideal",
  "be on good terms with",
  "bargain",
  "bulk",
  "come upon",
  "bring about",
];

test("word list contains every supplied item", () => {
  assert.deepEqual(words.map((item) => item.word), required);
});

test("dictation lesson uses every supplied word", () => {
  const text = lesson.sentences.map((item) => item.text.toLowerCase()).join(" ");
  for (const word of required) {
    assert.equal(text.includes(word), true, word);
  }
  assert.equal(lesson.sentences.length, 10);
});

test("vocabulary quiz has one question per word and four options", () => {
  assert.equal(quiz.length, 10);
  for (const question of quiz) {
    assert.equal(question.options.length, 4);
    assert.equal(question.options.includes(question.answer), true);
    assert.match(question.stem, /______/);
  }
});
