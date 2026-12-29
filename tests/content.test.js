import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const words = JSON.parse(readFileSync(new URL("../site/content/words.json", import.meta.url))).words;
const quiz = JSON.parse(readFileSync(new URL("../site/content/vocabulary.json", import.meta.url))).questions;
const source = readFileSync(new URL("../scripts/vocabulary.md", import.meta.url), "utf8")
  .split("\n")
  .filter((line) => line.startsWith("- "))
  .map((line) => line.slice(2).trim());

test("word list contains every supplied B2 item", () => {
  assert.equal(words.length, source.length);
  assert.deepEqual(words.map((item) => item.source), source);
  assert.ok(words.every((item) => item.level === "B2"));
});

test("vocabulary quiz has one B2 question per word and four options", () => {
  assert.equal(quiz.length, words.length);
  for (const question of quiz) {
    assert.equal(question.level, "B2");
    assert.equal(question.options.length, 4);
    assert.equal(question.options.includes(question.answer), true);
    assert.match(question.stem, /______/);
  }
});
