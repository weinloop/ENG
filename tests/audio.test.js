import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { readFileSync } from "node:fs";

const words = JSON.parse(readFileSync(new URL("../site/content/words.json", import.meta.url))).words;
const lesson = JSON.parse(readFileSync(new URL("../site/content/lessons/tuesday-operations.json", import.meta.url)));
const voices = ["andrew", "emma"];

function assertClip(path) {
  assert.equal(existsSync(path), true, path);
  assert.ok(statSync(path).size > 1000, path);
}

test("Andrew and Emma neural clips exist for every word, example, and sentence", () => {
  for (const voice of voices) {
    for (const word of words) {
      assertClip(new URL(`../site/audio/${voice}/words/${word.id}.mp3`, import.meta.url));
      assertClip(new URL(`../site/audio/${voice}/examples/${word.id}.mp3`, import.meta.url));
    }
    for (const sentence of lesson.sentences) {
      const index = String(sentence.index).padStart(2, "0");
      assertClip(new URL(`../site/audio/${voice}/lessons/${lesson.id}/${index}.mp3`, import.meta.url));
    }
  }
});
