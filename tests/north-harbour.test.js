import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findStoryMatches } from "../site/js/marks.js";
import { hasPictogram, pictogramSvg } from "../site/js/pictogram.js";
import { readerWordDetail } from "../site/js/speak.js";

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

test("every North Harbour word has an Oxford-style detail, synonyms, and antonyms", () => {
  const details = [];
  for (const word of words) {
    const detail = String(word.definitionDetail || "").trim();
    const count = detail.split(/\s+/).filter(Boolean).length;
    assert.ok(detail, word.source);
    assert.notEqual(detail, word.definition, word.source);
    assert.ok(count >= 8 && count <= 30, `${word.source}: ${count} words`);
    details.push(detail);

    assert.equal(Array.isArray(word.synonyms), true, word.source);
    assert.ok(word.synonyms.length >= 1 && word.synonyms.length <= 3, word.source);
    for (const item of word.synonyms) {
      assert.equal(typeof item, "string");
      assert.ok(item.trim(), word.source);
      assert.notEqual(item.toLowerCase(), word.word.toLowerCase(), word.source);
    }

    assert.equal(Array.isArray(word.antonyms), true, word.source);
    assert.ok(word.antonyms.length >= 1 && word.antonyms.length <= 3, word.source);
    for (const item of word.antonyms) {
      assert.equal(typeof item, "string");
      assert.ok(item.trim(), word.source);
    }
    if (word.antonyms.includes("none")) {
      assert.deepEqual(word.antonyms, ["none"], word.source);
    }
  }
  assert.equal(new Set(details).size, details.length);
});

test("a North Harbour word popup shows the detail, synonyms, antonyms, and example", () => {
  const html = readerWordDetail(
    '<svg class="word-pictogram" viewBox="0 0 96 96" aria-hidden="true"></svg>',
    "the place that someone is travelling to, or that something is being sent to",
    ["goal", "end point"],
    ["origin", "starting point"],
    "North Harbour was her destination.",
  );
  const pic = html.indexOf("word-pictogram");
  const detail = html.indexOf("the place that someone is travelling to");
  const synonyms = html.indexOf("Synonyms");
  const antonyms = html.indexOf("Antonyms");
  const gap = html.indexOf("speak-gap");
  const example = html.indexOf("North Harbour was her destination.");
  assert.ok(pic >= 0 && detail > pic && synonyms > detail && antonyms > synonyms && gap > antonyms && example > gap);
  assert.match(html, /goal, end point/);
  assert.match(html, /origin, starting point/);
});

test("the North Harbour story matches every travel word in reading form", () => {
  const found = new Set(findStoryMatches(text, words).map((item) => item.id));
  for (const word of words) {
    assert.equal(found.has(word.id), true, word.source);
  }
});
