import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findStoryMatches } from "../site/js/marks.js";
import { wordBySource } from "../site/js/speak.js";
import {
  completedDictationDates,
  dictationDates,
  extractProperNounHints,
  markDictationCompleted,
  nextDictationLoop,
  packForDictationDate,
  parseEnglishNumber,
  resolveDictationDate,
  dictationAutoPlayOnRender,
  firstDictationErrorCaret,
  startDictationLoop,
  toCanonical,
  validateDictation,
  visibleDictationHints,
} from "../site/js/dictation.js";
import { renderDictationCalendar } from "../site/js/dictation-page.js";

const schedule = JSON.parse(readFileSync(new URL("../site/content/schedule.json", import.meta.url)));
const dictation = JSON.parse(readFileSync(new URL("../site/content/dictation.json", import.meta.url)));
const words = JSON.parse(readFileSync(new URL("../site/content/words.json", import.meta.url))).words;

test("dictation checking ignores case and punctuation", () => {
  const result = validateDictation("the train leaves at six", "The train leaves at six.");
  assert.equal(result.correct, true);
  assert.deepEqual(
    result.words.map((item) => item.status),
    ["correct", "correct", "correct", "correct", "correct"],
  );
});

test("a contraction matches the full form", () => {
  assert.equal(toCanonical("dont"), toCanonical("donot"));
  const result = validateDictation("I dont agree.", "I do not agree.");
  assert.equal(result.correct, true);
});

test("an English number matches the same digit", () => {
  assert.equal(parseEnglishNumber("twelve"), 12);
  const result = validateDictation("The meeting starts at 12.", "The meeting starts at twelve.");
  assert.equal(result.correct, true);
});

test("Enter after a wrong answer places the caret at the end of the first wrong word", () => {
  const input = "The train leave at six.";
  assert.equal(firstDictationErrorCaret(input, "The train leaves at six."), input.indexOf("leave") + "leave".length);
  assert.equal(firstDictationErrorCaret("The train", "The train leaves at six."), "The train".length);
  assert.equal(firstDictationErrorCaret("The train leaves at six now.", "The train leaves at six."), "The train leaves at six now.".length);
  assert.equal(firstDictationErrorCaret("The train leaves at six.", "The train leaves at six."), null);
});

test("a wrong word marks the first wrong letter", () => {
  const result = validateDictation("The train leave at six.", "The train leaves at six.");
  assert.equal(result.correct, false);
  const wrong = result.words.find((item) => item.status === "wrong");
  assert.equal(wrong.text, "leaves");
  assert.equal(wrong.errorIndex, 5);
});

test("missing words stay hidden and extra words fail the sentence", () => {
  const missing = validateDictation("The train", "The train leaves at six.");
  assert.equal(missing.correct, false);
  assert.equal(missing.words.filter((item) => item.status === "hidden").length, 3);
  const extra = validateDictation("The train leaves at six now.", "The train leaves at six.");
  assert.equal(extra.correct, false);
});

test("every dated word group has a two-person dialogue that uses that day's words", () => {
  assert.equal(dictation.packs.length, schedule.groups.length);
  for (const group of schedule.groups) {
    const pack = packForDictationDate(dictation.packs, group.date);
    assert.ok(pack, group.date);
    assert.ok(pack.lines.length >= 8, group.date);
    const speakers = new Set(pack.lines.map((line) => line.speaker));
    assert.equal(speakers.has("andrew"), true, group.date);
    assert.equal(speakers.has("emma"), true, group.date);
    const text = pack.lines.map((line) => line.text).join(" ");
    const dayWords = group.words.map((source) => wordBySource(words, source));
    const found = new Set(findStoryMatches(text, dayWords).map((item) => item.id));
    for (const item of dayWords) assert.equal(found.has(item.id), true, `${group.date} ${item.source}`);
  }
});

test("the dictation page opens the requested date, then today, then the newest date", () => {
  const dates = dictationDates(dictation.packs);
  assert.equal(resolveDictationDate("2026-12-29", dates, "2026-12-30"), "2026-12-29");
  assert.equal(resolveDictationDate("", dates, "2027-01-01"), "2027-01-01");
  assert.equal(resolveDictationDate("", dates, "2027-01-02"), "2027-01-01");
});

test("proper-noun hints ignore ordinary words and can be clicked away", () => {
  const hints = extractProperNounHints("Please call Jack in London.");
  assert.deepEqual(
    hints.map((item) => item.name),
    ["Jack", "London"],
  );
  const visible = visibleDictationHints(hints, new Set(["jack"]), new Set());
  assert.deepEqual(
    visible.map((item) => item.name),
    ["London"],
  );
});

test("entering the dictation page does not autoplay, but Previous and Next still can", () => {
  assert.equal(dictationAutoPlayOnRender({ fromNavigation: true, skipAutoPlay: false }), false);
  assert.equal(dictationAutoPlayOnRender({ fromNavigation: false, skipAutoPlay: false }), true);
  assert.equal(dictationAutoPlayOnRender({ fromNavigation: false, skipAutoPlay: true }), false);
  assert.equal(dictationAutoPlayOnRender({ fromNavigation: false, skipAutoPlay: false, correct: true }), false);
});

test("starting a sentence keeps the selected loop times", () => {
  assert.equal(startDictationLoop(2), 2);
  assert.equal(startDictationLoop("3"), 3);
  assert.deepEqual(nextDictationLoop(2), { remaining: 1, again: true });
  assert.deepEqual(nextDictationLoop(1), { remaining: 0, again: false });
});

test("finishing a day's dictation marks that date completed once", () => {
  assert.deepEqual(completedDictationDates(null), []);
  const marked = markDictationCompleted(["2026-12-30"], "2026-12-31");
  assert.deepEqual(marked, ["2026-12-30", "2026-12-31"]);
  assert.deepEqual(markDictationCompleted(marked, "2026-12-31"), ["2026-12-30", "2026-12-31"]);
});

test("the dictation calendar marks a completed date", () => {
  const html = renderDictationCalendar({
    dates: ["2026-12-30", "2026-12-31"],
    dateKey: "2026-12-31",
    month: "2026-12",
    open: true,
    today: "2027-01-01",
    months: ["2026-12"],
    completedDates: ["2026-12-31"],
  });
  assert.match(html, /class="[^"]*learned[^"]*"[^>]*data-date="2026-12-31"/);
  assert.match(html, /2026-12-31, completed/);
  assert.doesNotMatch(html, /class="[^"]*learned[^"]*"[^>]*data-date="2026-12-30"/);
});
