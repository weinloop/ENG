import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { readFileSync } from "node:fs";

const words = JSON.parse(readFileSync(new URL("../site/content/words.json", import.meta.url))).words;
const speaking = JSON.parse(readFileSync(new URL("../site/content/speaking.json", import.meta.url))).packs;
const voices = ["andrew", "emma"];

function assertClip(path) {
  assert.equal(existsSync(path), true, path);
  assert.ok(statSync(path).size > 1000, path);
}

test("Andrew and Emma neural clips exist for every B2 word and example", () => {
  for (const voice of voices) {
    for (const word of words) {
      assertClip(new URL(`../site/audio/${voice}/words/${word.id}.mp3`, import.meta.url));
      assertClip(new URL(`../site/audio/${voice}/examples/${word.id}.mp3`, import.meta.url));
    }
  }
});

test("Andrew and Emma neural clips exist for every daily speaking sentence and passage", () => {
  for (const voice of voices) {
    for (const pack of speaking) {
      for (let index = 1; index <= 5; index += 1) {
        assertClip(new URL(`../site/audio/${voice}/speaking/${pack.date}-s${index}.mp3`, import.meta.url));
      }
      assertClip(new URL(`../site/audio/${voice}/speaking/${pack.date}-passage.mp3`, import.meta.url));
    }
  }
});
