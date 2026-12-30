import test from "node:test";
import assert from "node:assert/strict";
import { findStoryMatches } from "../site/js/marks.js";

const words = [
  { id: "ransom", word: "ransom", source: "ransom" },
  { id: "bring-about", word: "bring about", source: "bring about" },
  { id: "recruit", word: "recruit", source: "recruit" },
  { id: "in-time", word: "in time", source: "in time" },
];

test("story matching finds a base word, an inflection, and a phrase form", () => {
  const text = "The ransom note arrived. They recruited two nurses. Clear ownership can bring about a faster recovery.";
  const matches = findStoryMatches(text, words);
  assert.deepEqual(
    matches.map((item) => [item.id, text.slice(item.start, item.end)]),
    [
      ["ransom", "ransom"],
      ["recruit", "recruited"],
      ["bring-about", "bring about"],
    ],
  );
});

test("story matching prefers the longer phrase over a shorter overlapping word", () => {
  const text = "The doctor arrived in time to help.";
  const matches = findStoryMatches(text, [...words, { id: "time", word: "time", source: "time" }]);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].id, "in-time");
  assert.equal(text.slice(matches[0].start, matches[0].end), "in time");
});
