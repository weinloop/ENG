import test from "node:test";
import assert from "node:assert/strict";
import { PICTOGRAM_PARTS, hasPictogram, pictogramSvg } from "../site/js/pictogram.js";

const TODAY = ["ransom", "monetary", "audit", "elevate", "wrap", "liable", "in time", "chaos", "set out", "authority"];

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

test("a word without a sample pictogram returns no drawing", () => {
  assert.equal(hasPictogram("ransom"), true);
  assert.equal(hasPictogram("in time"), true);
  assert.equal(hasPictogram("warehouse"), false);
  assert.equal(pictogramSvg("warehouse"), "");
  assert.equal(pictogramSvg(""), "");
});
