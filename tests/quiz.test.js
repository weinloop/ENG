import test from "node:test";
import assert from "node:assert/strict";
import { buildQuiz, pickDistractors } from "../site/js/quiz.js";

const words = [
  { id: "recruit", word: "recruit", partOfSpeech: "verb", level: "B1", definition: "to hire someone for a job", example: "We need to recruit two backend engineers this quarter." },
  { id: "aspire", word: "aspire", partOfSpeech: "verb", level: "B1", definition: "to hope to achieve something", example: "Many developers aspire to become technical managers." },
  { id: "bargain", word: "bargain", partOfSpeech: "verb", level: "B1", definition: "to discuss a price or deal", example: "The manager will bargain with the vendor over support hours." },
  { id: "bring-about", word: "bring about", partOfSpeech: "verb", level: "B2", definition: "to make something happen", example: "Clear ownership can bring about faster incident recovery." },
  { id: "bulk", word: "bulk", partOfSpeech: "noun", level: "B1", definition: "the largest part of something", example: "The bulk of the sprint was spent on regression testing." },
];

test("distractors prefer the same part of speech", () => {
  const distractors = pickDistractors(words[0], words, 3);
  assert.equal(distractors.length, 3);
  assert.ok(distractors.every((item) => item.id !== "recruit"));
  assert.ok(distractors.filter((item) => item.partOfSpeech === "verb").length >= 2);
});

test("quiz blanks the target word and keeps four options", () => {
  const quiz = buildQuiz(words);
  assert.equal(quiz.length, 5);
  const recruit = quiz.find((item) => item.answer === "recruit");
  assert.match(recruit.stem, /______/);
  assert.equal(recruit.options.length, 4);
  assert.ok(recruit.options.includes("recruit"));
});
