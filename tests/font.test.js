import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_FONT_SCALE,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FONT_SCALE_STEP,
  adjustFontScale,
  normalizeFontScale,
} from "../site/js/font.js";

test("default font size is 12 pt at 100 percent", () => {
  assert.equal(DEFAULT_FONT_SCALE, 100);
  assert.equal(normalizeFontScale(undefined), 100);
});

test("font size changes in 10 percent steps", () => {
  assert.equal(FONT_SCALE_STEP, 10);
  assert.equal(adjustFontScale(100, 1), 110);
  assert.equal(adjustFontScale(100, -1), 90);
});

test("font size stays within the allowed range", () => {
  assert.equal(adjustFontScale(FONT_SCALE_MIN, -1), FONT_SCALE_MIN);
  assert.equal(adjustFontScale(FONT_SCALE_MAX, 1), FONT_SCALE_MAX);
  assert.equal(normalizeFontScale(103), 100);
  assert.equal(normalizeFontScale(20), FONT_SCALE_MIN);
  assert.equal(normalizeFontScale(250), FONT_SCALE_MAX);
});
