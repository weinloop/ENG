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
  startDictationTimer,
  toCanonical,
  validateDictation,
  visibleDictationHints,
  normalizeDictationAttempts,
  filterDictationHistory,
  formatCompletedAt,
} from "../site/js/dictation.js";
import { renderDictationCalendar, renderDictationHistory } from "../site/js/dictation-page.js";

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
  assert.match(html, /href="#\/dictation\/history"/);
  assert.match(html, />History</);
  assert.match(html, /href="#\/speak\/2026-12-31"/);
  assert.match(html, />Speak</);
});

test("dictation duration starts when the Dictation tab opens, not when Write opens", () => {
  const openedOnWrite = startDictationTimer({ date: "000", startTime: 0, dictationStarted: false }, "write", 1_000);
  assert.equal(openedOnWrite.startTime, 0);
  assert.equal(openedOnWrite.dictationStarted, false);
  const openedOnSpeak = startDictationTimer(openedOnWrite, "speak", 5_000);
  assert.equal(openedOnSpeak.startTime, 0);
  const openedOnDictation = startDictationTimer(openedOnSpeak, "dictation", 20_000);
  assert.equal(openedOnDictation.startTime, 20_000);
  assert.equal(openedOnDictation.dictationStarted, true);
  const stayedOnDictation = startDictationTimer(openedOnDictation, "dictation", 25_000);
  assert.equal(stayedOnDictation.startTime, 20_000);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /startDictationTimer/);
});

test("dictation history keeps content date, duration, completion time, and terminal", () => {
  const items = normalizeDictationAttempts([
    {
      date: "2027-01-01",
      duration: 252,
      completedAt: "2027-01-01T05:40:00.000Z",
      terminal: "Computer",
      deviceId: "desk-1",
    },
    {
      date: "2026-12-31",
      duration: 90,
    },
  ]);
  assert.equal(items[0].date, "2027-01-01");
  assert.equal(items[0].duration, 252);
  assert.equal(items[0].completedAt, "2027-01-01T05:40:00.000Z");
  assert.equal(items[0].terminal, "Computer");
  assert.equal(items[1].terminal, "Unknown");
  assert.equal(formatCompletedAt(""), "Unknown");
  assert.equal(formatCompletedAt("2027-01-01T05:40:00.000Z"), "2027-01-01 13:40");
  assert.equal(formatCompletedAt("2027-01-01T23:35:00.000Z"), "2027-01-02 07:35");
});

test("dictation history dates fall back to the China calendar day", () => {
  const items = normalizeDictationAttempts([
    { completedAt: "2027-01-01T23:35:00.000Z", duration: 49 },
  ]);
  assert.equal(items[0].date, "2027-01-02");
});

test("dictation history can be filtered by practice date", () => {
  const items = normalizeDictationAttempts([
    { id: "a", date: "2027-01-01", duration: 10, completedAt: "2027-01-01T05:00:00.000Z", terminal: "Phone" },
    { id: "b", date: "2026-12-31", duration: 20, completedAt: "2026-12-31T05:00:00.000Z", terminal: "Computer" },
  ]);
  assert.deepEqual(
    filterDictationHistory(items, { date: "2027-01-01" }).map((item) => item.id),
    ["a"],
  );
  const html = renderDictationHistory({
    items: filterDictationHistory(items, { date: "2027-01-01" }),
    date: "2027-01-01",
  });
  assert.match(html, /2027-01-01/);
  assert.match(html, /00:10/);
  assert.match(html, /Phone/);
  assert.match(html, /name="history-date"/);
  assert.doesNotMatch(html, /type="date"/);
  assert.doesNotMatch(html, /2026-12-31/);
});

test("dictation history uses an English calendar instead of a native date field", () => {
  const closed = renderDictationHistory({
    items: [],
    date: "2027-01-01",
    calendarOpen: false,
    month: "2027-01",
    months: ["2026-12", "2027-01"],
    today: "2027-01-01",
  });
  assert.match(closed, /2027-01-01/);
  assert.doesNotMatch(closed, /type="date"/);
  assert.doesNotMatch(closed, /年/);
  const open = renderDictationHistory({
    items: [],
    date: "2027-01-01",
    calendarOpen: true,
    month: "2027-01",
    months: ["2026-12", "2027-01"],
    today: "2027-01-01",
  });
  assert.match(open, /January 2027/);
  assert.match(open, />Sun</);
  assert.match(open, />Mon</);
  assert.match(open, /data-action="history-date"/);
  assert.doesNotMatch(open, /type="date"/);
});
