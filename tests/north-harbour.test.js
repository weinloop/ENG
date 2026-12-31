import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findStoryMatches } from "../site/js/marks.js";
import { hasPictogram, pictogramSvg } from "../site/js/pictogram.js";

const words = JSON.parse(readFileSync(new URL("../site/content/north-harbour.json", import.meta.url))).words;
const html = readFileSync(new URL("../site/content/north-harbour.html", import.meta.url), "utf8");
const text = html.replace(/<[^>]+>/g, " ");

test("the North Harbour reading page uses a formal story layout", () => {
  assert.match(html, /<article class="story reader-story">/);
  assert.match(html, /<h1 class="page-title">The Road Back to North Harbour<\/h1>/);
  assert.match(html, /<h2>The First Road<\/h2>/);
  assert.match(html, /<h2>The Last Open Road<\/h2>/);
  assert.match(html, /Angenla stood in a small room/);
  assert.doesNotMatch(html, /play-speak|Short passage/);
});

test("the North Harbour word list covers all 217 travel words", () => {
  assert.equal(words.length, 217);
  assert.equal(new Set(words.map((item) => item.source)).size, 217);
  for (const word of words) {
    assert.ok(word.definition);
    assert.ok(word.example);
    assert.equal(hasPictogram(word.source), true, word.source);
    assert.match(pictogramSvg(word.source), /^<svg\b/, word.source);
  }
});

test("the North Harbour story matches every travel word in reading form", () => {
  const found = new Set(findStoryMatches(text, words).map((item) => item.id));
  for (const word of words) {
    assert.equal(found.has(word.id), true, word.source);
  }
});
