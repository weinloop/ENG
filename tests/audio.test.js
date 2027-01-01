import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { readFileSync } from "node:fs";

const words = JSON.parse(readFileSync(new URL("../site/content/words.json", import.meta.url))).words;
const bec = JSON.parse(readFileSync(new URL("../site/content/bec.json", import.meta.url)));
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

test("Andrew and Emma neural clips exist for every BEC word", () => {
  for (const voice of voices) {
    for (const word of bec.words) {
      assertClip(new URL(`../site/audio/${voice}/words/${word.id}.mp3`, import.meta.url));
    }
  }
});

test("Andrew and Emma neural clips exist for every BEC example", () => {
  for (const voice of voices) {
    for (const word of bec.words) {
      assertClip(new URL(`../site/audio/bec/examples/${voice}/${word.id}.mp3`, import.meta.url));
    }
  }
});

test("neural clips exist for every BEC dictation line", () => {
  for (const dialogue of bec.dialogues) {
    for (const line of dialogue.lines) {
      assertClip(new URL(`../site/audio/bec/dictation/${dialogue.id}/${line.index}.mp3`, import.meta.url));
    }
  }
});
