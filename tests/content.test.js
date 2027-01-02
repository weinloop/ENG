import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const words = JSON.parse(readFileSync(new URL("../site/content/words.json", import.meta.url))).words;
const quiz = JSON.parse(readFileSync(new URL("../site/content/vocabulary.json", import.meta.url))).questions;
const source = readFileSync(new URL("../scripts/vocabulary.md", import.meta.url), "utf8")
  .split("\n")
  .filter((line) => line.startsWith("- "))
  .map((line) => line.slice(2).trim());

test("word list contains every supplied B2 item", () => {
  assert.equal(words.length, source.length);
  assert.equal(words.length, 589);
  assert.deepEqual(words.map((item) => item.source), source);
  assert.ok(words.every((item) => item.level === "B2"));
});

test("schedule covers every word once and starts with today's ten words", () => {
  const schedule = JSON.parse(readFileSync(new URL("../site/content/schedule.json", import.meta.url)));
  const scheduled = schedule.groups.flatMap((group) => group.words);
  assert.equal(scheduled.length, 589);
  assert.deepEqual(scheduled, source);
  assert.deepEqual(schedule.groups[0], {
    date: "2027-01-01",
    words: ["rival", "frost", "insulate", "ravage", "transit", "cucumber", "blot", "innumerable", "naval", "historic"],
  });
});

test("story page includes the short story and its section headings", () => {
  const story = readFileSync(new URL("../site/content/story.html", import.meta.url), "utf8");
  assert.match(story, /The Night Shift Model/);
  assert.match(story, /Angenla had managed the IT department/);
  assert.match(story, /Night School/);
  assert.match(story, /The Night the Demo Failed/);
  assert.match(story, /The model on the night shift would keep running/);
  assert.doesNotMatch(story, /Lin Hao/);
});

test("runway story page explains how an IT startup operates", () => {
  const story = readFileSync(new URL("../site/content/runway.html", import.meta.url), "utf8");
  assert.match(story, /<h1 class="page-title">Runway<\/h1>/);
  assert.match(story, /Angenla had spent six years/);
  assert.match(story, /What a Startup Actually Is/);
  assert.match(story, /Money, Metrics, and the Board/);
  assert.match(story, /how a startup actually runs/);
});

test("eval set story page explains how an AI startup operates", () => {
  const story = readFileSync(new URL("../site/content/eval-set.html", import.meta.url), "utf8");
  assert.match(story, /<h1 class="page-title">The Eval Set<\/h1>/);
  assert.match(story, /Angenla had spent eight years/);
  assert.match(story, /Data Is Not a Download/);
  assert.match(story, /The Week the Draft Failed/);
  assert.match(story, /the evaluation set could wait/);
  assert.doesNotMatch(story, /Hannah/);
});

test("every definition is a short unique explanation in plain English", () => {
  const definitions = words.map((item) => item.definition);
  assert.equal(new Set(definitions).size, definitions.length);
  for (const word of words) {
    const count = word.definition.trim().split(/\s+/).length;
    assert.ok(count >= 2 && count <= 12, `${word.source}: ${word.definition}`);
    assert.doesNotMatch(
      word.definition,
      /;|especially|relating to|related to|the act of|the state of|the quality of|official examination/i,
      word.source,
    );
    assert.equal(word.exampleMeaning, `In this sentence, ${word.word} means: ${word.definition}.`);
  }
});

test("date fields use an English calendar instead of a native date input", () => {
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  const dictationPage = readFileSync(new URL("../site/js/dictation-page.js", import.meta.url), "utf8");
  assert.doesNotMatch(app, /type="date"/);
  assert.doesNotMatch(dictationPage, /type="date"/);
  assert.match(app, /Study date/);
  assert.match(dictationPage, /Practice date/);
});

test("Vocabulary settings live on the Settings page", () => {
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  const vocabStart = app.indexOf("async function renderVocabularyHome");
  const vocabEnd = app.indexOf("function currentQuestion");
  const settingsStart = app.indexOf("async function renderSettings");
  const settingsEnd = app.indexOf("function recallBackHref");
  const vocabulary = app.slice(vocabStart, vocabEnd);
  const settings = app.slice(settingsStart, settingsEnd);
  assert.doesNotMatch(vocabulary, /Auto-play pronunciation/);
  assert.doesNotMatch(vocabulary, /Auto-check answers/);
  assert.doesNotMatch(vocabulary, /data-setting="voice"/);
  assert.doesNotMatch(vocabulary, /Meanings are shown in English/);
  assert.match(settings, /data-setting="voice"/);
  assert.match(settings, /Auto-play pronunciation/);
  assert.match(settings, /Auto-check answers/);
  assert.match(settings, /Meanings are shown in English/);
  const changeStart = app.indexOf('const setting = event.target.dataset.setting;');
  const changeHandler = app.slice(changeStart, app.indexOf('document.addEventListener("submit"', changeStart));
  assert.match(changeHandler, /setting === "voice" \|\| setting === "autoPlay" \|\| setting === "autoCheck"/);
  assert.match(changeHandler, /await renderSettings\(\)/);
  assert.doesNotMatch(changeHandler, /await renderVocabularyHome\(\)/);
});

test("the site title and home heading use English Practice", () => {
  const index = readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  const dictationPage = readFileSync(new URL("../site/js/dictation-page.js", import.meta.url), "utf8");
  assert.match(index, /<title>English Practice<\/title>/);
  assert.match(index, /<a class="brand" href="#\/">English Practice<\/a>/);
  assert.match(dictationPage, /<h1 class="page-title">Dictation<\/h1>/);
  assert.doesNotMatch(index, /English Vocabulary/);
  assert.doesNotMatch(app, /Learn English Vocabulary/);
});

test("vocabulary quiz has one B2 question per word and four options", () => {
  assert.equal(quiz.length, words.length);
  for (const question of quiz) {
    assert.equal(question.level, "B2");
    assert.equal(question.options.length, 4);
    assert.equal(question.options.includes(question.answer), true);
    assert.match(question.stem, /______/);
  }
});
