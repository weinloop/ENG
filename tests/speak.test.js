import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findStoryMatches } from "../site/js/marks.js";
import {
  buildFallbackPack,
  calendarDays,
  isSpeakDateAvailable,
  learnedDateSet,
  monthKey,
  packForDate,
  resolveSpeakDate,
  shiftMonth,
  speakPassageHtml,
  speakPassageToolbarHtml,
  readerWordDetail,
  speakWordDetail,
  speakingDates,
  toggleLearnedDate,
  wordBySource,
  wordCount,
} from "../site/js/speak.js";

const schedule = JSON.parse(readFileSync(new URL("../site/content/schedule.json", import.meta.url)));
const speaking = JSON.parse(readFileSync(new URL("../site/content/speaking.json", import.meta.url)));
const words = JSON.parse(readFileSync(new URL("../site/content/words.json", import.meta.url))).words;

test("every dated word group has a passage of at most 60 words", () => {
  assert.equal(speaking.packs.length, schedule.groups.length);
  for (const group of schedule.groups) {
    const pack = speaking.packs.find((item) => item.date === group.date);
    assert.ok(pack, group.date);
    assert.deepEqual(pack.words, group.words);
    const count = wordCount(pack.passage);
    assert.ok(count >= 40 && count <= 60, `${group.date} has ${count} words`);
  }
});

test("every Speak passage uses that day's words in natural form", () => {
  for (const group of schedule.groups) {
    const pack = speaking.packs.find((item) => item.date === group.date);
    const dayWords = group.words.map((source) => wordBySource(words, source));
    const found = new Set(findStoryMatches(pack.passage, dayWords).map((item) => item.id));
    for (const item of dayWords) {
      assert.equal(found.has(item.id), true, `${group.date} passage is missing ${item.source}`);
    }
  }
});

test("a newly added day can fall back to that day's example sentences", () => {
  const pack = buildFallbackPack("2026-12-31", [
    { word: "alpha", source: "alpha", example: "Please check the alpha file before lunch." },
    { word: "beta", source: "beta", example: "The beta note is ready." },
  ]);
  assert.equal(pack.fallback, true);
  assert.equal(packForDate([pack], "2026-12-31").date, "2026-12-31");
  assert.ok(wordCount(pack.passage) > 0);
});

test("speaking dates include every authored day and any later local group", () => {
  const dates = speakingDates(speaking.packs, [
    { date: "2027-01-02", words: ["alpha"] },
    { date: "2027-01-01", words: ["rival"] },
  ]);
  assert.equal(dates[0], "2027-01-02");
  assert.equal(dates[1], "2027-01-01");
  assert.equal(dates.at(-1), "2026-10-29");
  assert.equal(dates.length, speaking.packs.length + 1);
});

test("the speak page opens the requested date, then today, then the newest date", () => {
  const dates = ["2026-12-31", "2026-12-30", "2026-12-29"];
  assert.equal(resolveSpeakDate("2026-12-29", dates, "2026-12-30"), "2026-12-29");
  assert.equal(resolveSpeakDate("", dates, "2026-12-30"), "2026-12-30");
  assert.equal(resolveSpeakDate("2026-01-01", dates, "2026-12-30"), "2026-12-30");
  assert.equal(resolveSpeakDate("", dates, "2027-01-01"), "2026-12-31");
});

test("every B2 word has an Oxford-style detail, synonyms, and antonyms", () => {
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

test("a Speak word popup shows the pictogram, Oxford detail, synonyms, antonyms, example, and pronunciation", () => {
  const html = readerWordDetail(
    '<svg class="word-pictogram" viewBox="0 0 96 96" aria-hidden="true"></svg>',
    "to travel by standing beside the road and getting free rides from drivers who are willing to stop",
    ["thumb a lift", "hitch a ride"],
    ["none"],
    "After the train stopped, they had to hitchhike to the next town.",
    '<button type="button" class="icon-btn" data-action="play-example" data-id="hitchhike" aria-label="Play example">play</button>',
  );
  const pic = html.indexOf("word-pictogram");
  const detail = html.indexOf("to travel by standing beside the road");
  const synonyms = html.indexOf("Synonyms");
  const antonyms = html.indexOf("Antonyms");
  const example = html.indexOf("After the train stopped");
  const pronunciation = html.indexOf("play-example");
  assert.ok(pic >= 0 && detail > pic && synonyms > detail && antonyms > synonyms && example > antonyms && pronunciation > example);
  assert.match(html, /thumb a lift, hitch a ride/);
  assert.match(html, /none/);
});

test("a speaking word list item can open that word's English meaning and example", () => {
  const ransom = wordBySource(words, "ransom");
  const phrase = wordBySource(words, "be on good terms with sb.");
  assert.equal(ransom.definition, "money paid to free someone who is being held");
  assert.match(ransom.example, /ransom/i);
  assert.equal(phrase.definition, "to be friendly with someone");
  assert.match(phrase.example, /good terms/i);
  assert.equal(wordBySource(words, "missing-word"), null);
});

test("today's speaking pack uses the day's new words", () => {
  const pack = speaking.packs.find((item) => item.date === "2027-01-01");
  const text = pack.passage.toLowerCase();
  for (const word of ["rival", "frost", "insulate", "ravage", "transit", "cucumber", "blot", "innumerable", "naval", "historic"]) {
    assert.equal(text.includes(word), true, word);
  }
});

test("a Speak passage toolbar can repeat the passage until stopped", () => {
  const idle = speakPassageToolbarHtml(false);
  assert.match(idle, /data-action="play-speak"/);
  assert.match(idle, /data-action="toggle-speak-loop"/);
  assert.match(idle, /aria-pressed="false"/);
  assert.match(idle, /aria-label="Repeat passage"/);
  const looping = speakPassageToolbarHtml(true);
  assert.match(looping, /aria-pressed="true"/);
  assert.match(looping, /aria-label="Stop repeating passage"/);
});

test("a Speak passage bolds that day's learning words and opens them", () => {
  const pack = speaking.packs.find((item) => item.date === "2026-12-31");
  const dayWords = pack.words.map((source) => wordBySource(words, source));
  const html = speakPassageHtml(pack.passage, dayWords);
  assert.match(html, /<button[^>]*data-action="speak-word"[^>]*data-source="hitchhike"[^>]*><strong>hitchhike<\/strong><\/button>/);
  assert.match(html, /<strong>bewilder<\/strong>/);
  assert.doesNotMatch(html, /<strong>After<\/strong>/);
  assert.equal(html.includes("<script>"), false);
});

test("the old speak route now opens the dictation themes", () => {
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  const index = readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
  assert.match(app, /parts\[0\] === "speak"/);
  assert.match(app, /location.hash = "#\/dictation"/);
  assert.doesNotMatch(index, /href="#\/speak">Speak</);
});

test("calendar day numbers stay centered in each date cell", () => {
  const css = readFileSync(new URL("../site/css/app.css", import.meta.url), "utf8");
  const rule = css.match(/\.speak-day\s*\{[^}]+\}/);
  assert.ok(rule, "missing .speak-day rule");
  assert.match(rule[0], /justify-content:\s*center/);
  assert.match(rule[0], /text-align:\s*center/);
});

test("word popup details are left aligned", () => {
  const css = readFileSync(new URL("../site/css/app.css", import.meta.url), "utf8");
  const detail = css.match(/\.speak-word-detail\s*\{[^}]+\}/);
  const example = css.match(/\.speak-example-row\s*\{\s*display:\s*flex;[^}]+\}/);
  assert.ok(detail, "missing .speak-word-detail rule");
  assert.ok(example, "missing .speak-example-row rule");
  assert.match(detail[0], /align-items:\s*(flex-start|start)/);
  assert.match(detail[0], /text-align:\s*left/);
  assert.doesNotMatch(detail[0], /text-align:\s*center/);
  assert.match(example[0], /justify-content:\s*(flex-start|start)/);
});

test("the dictation Play label stays centered in its button", () => {
  const css = readFileSync(new URL("../site/css/app.css", import.meta.url), "utf8");
  const rule = css.match(/\.dictation-play\s*\{[^}]+\}/);
  assert.ok(rule, "missing .dictation-play rule");
  assert.match(rule[0], /justify-content:\s*center/);
});

test("Speak dialogue speakers share one column and the sentence line height", () => {
  const css = readFileSync(new URL("../site/css/app.css", import.meta.url), "utf8");
  const line = css.match(/\.dialogue-line\s*\{[^}]+\}/);
  const speaker = css.match(/\.dialogue-speaker\s*\{[^}]+\}/);
  const passage = css.match(/\.speak-list p,\s*\.speak-passage\s*\{[^}]+\}/);
  assert.ok(line, "missing .dialogue-line rule");
  assert.ok(speaker, "missing .dialogue-speaker rule");
  assert.ok(passage, "missing .speak-passage rule");
  assert.match(line[0], /grid-template-columns:\s*auto\s+[\d.]+em\s+1fr/);
  assert.match(speaker[0], /font-size:\s*1\.12rem/);
  assert.match(speaker[0], /line-height:\s*1\.7/);
  assert.match(passage[0], /font-size:\s*1\.12rem/);
  assert.match(passage[0], /line-height:\s*1\.7/);
});

test("the speak calendar lays out December 2026 from Sunday and keeps every day", () => {
  const days = calendarDays("2026-12");
  assert.equal(days[0].date, "");
  assert.equal(days[1].date, "");
  assert.equal(days[2].date, "2026-12-01");
  assert.equal(days.at(-1).date, "");
  assert.equal(days.filter((item) => item.date).length, 31);
  assert.equal(days.find((item) => item.date === "2026-12-30").day, 30);
  assert.equal(monthKey("2026-12-30"), "2026-12");
  assert.equal(shiftMonth("2026-12", -1), "2026-11");
  assert.equal(shiftMonth("2026-01", -1), "2025-12");
});

test("a calendar day without a speaking pack is not selectable", () => {
  const dates = speakingDates(speaking.packs, []);
  assert.equal(isSpeakDateAvailable("2026-12-30", dates), true);
  assert.equal(isSpeakDateAvailable("2026-12-31", dates), true);
  assert.equal(isSpeakDateAvailable("2027-01-01", dates), true);
  assert.equal(isSpeakDateAvailable("2027-01-02", dates), false);
  assert.equal(isSpeakDateAvailable("2026-10-28", dates), false);
});

test("a learned speaking date can be marked and unmarked", () => {
  assert.deepEqual(learnedDateSet(null), []);
  assert.deepEqual(learnedDateSet({ dates: ["2026-12-30", ""] }), ["2026-12-30"]);
  const marked = toggleLearnedDate(["2026-12-29"], "2026-12-30");
  assert.deepEqual(marked, ["2026-12-29", "2026-12-30"]);
  assert.deepEqual(toggleLearnedDate(marked, "2026-12-30"), ["2026-12-29"]);
});
