import test from "node:test";
import assert from "node:assert/strict";
import { checkDictation, partialHint, tokenize } from "../site/js/check.js";

test("dictation ignores case, extra spaces, and ending punctuation", () => {
  const result = checkDictation("  The TRAIN leaves at six! ", "The train leaves at six.");
  assert.equal(result.correct, true);
});

test("dictation requires correct spelling", () => {
  const result = checkDictation("The train leave at six.", "The train leaves at six.");
  assert.equal(result.correct, false);
});

test("partial hint keeps matched words and hides the rest", () => {
  const hint = partialHint("The train leave at six", "The train leaves at six.");
  assert.equal(hint, "The train _____ at six");
});

test("tokenize splits phrases used in answers", () => {
  assert.deepEqual(tokenize("We need to bring about a safer release."), [
    "We",
    "need",
    "to",
    "bring",
    "about",
    "a",
    "safer",
    "release",
  ]);
});
