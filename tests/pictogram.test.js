import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PICTOGRAM_PARTS, hasPictogram, pictogramSvg } from "../site/js/pictogram.js";

const TODAY = ["ransom", "monetary", "audit", "elevate", "wrap", "liable", "in time", "chaos", "set out", "authority"];
const words = JSON.parse(readFileSync(new URL("../site/content/words.json", import.meta.url))).words;

test("the pictogram kit includes the reusable drawing parts", () => {
  for (const part of ["person", "coin", "lock", "document", "magnifier", "box", "arrow", "clock", "warning", "scale"]) {
    assert.equal(typeof PICTOGRAM_PARTS[part], "function", part);
    assert.match(PICTOGRAM_PARTS[part](), /<(circle|rect|path|line|polyline|polygon|ellipse)\b/);
  }
});

test("today's ten words each generate a distinct safe SVG pictogram", () => {
  const drawings = TODAY.map((word) => pictogramSvg(word));
  for (const [index, svg] of drawings.entries()) {
    assert.equal(hasPictogram(TODAY[index]), true, TODAY[index]);
    assert.match(svg, /^<svg\b/);
    assert.match(svg, /viewBox="0 0 96 96"/);
    assert.match(svg, /aria-hidden="true"/);
    assert.doesNotMatch(svg, /<script|onload=|javascript:/i);
  }
  assert.equal(new Set(drawings).size, TODAY.length);
});

test("every published word generates a safe SVG pictogram", () => {
  for (const word of words) {
    const svg = pictogramSvg(word.source);
    assert.equal(hasPictogram(word.source), true, word.source);
    assert.match(svg, /^<svg\b/, word.source);
    assert.match(svg, /viewBox="0 0 96 96"/, word.source);
    assert.match(svg, /aria-hidden="true"/, word.source);
    assert.doesNotMatch(svg, /<script|onload=|javascript:/i, word.source);
  }
});

test("an unknown or empty word returns no drawing", () => {
  assert.equal(hasPictogram("ransom"), true);
  assert.equal(hasPictogram("in time"), true);
  assert.equal(hasPictogram("warehouse"), true);
  assert.equal(hasPictogram("not-a-real-word"), false);
  assert.equal(pictogramSvg("not-a-real-word"), "");
  assert.equal(pictogramSvg(""), "");
});
