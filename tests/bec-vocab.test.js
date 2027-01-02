import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  applyWordMark,
  daysToFinish,
  normalizeBecVocabProgress,
  normalizeDailyCount,
  orderedBecWords,
  todayLearnState,
  wordsForSheet,
} from "../site/js/bec-vocab.js";
import {
  renderBecLearnPage,
  renderBecWordsPage,
  renderIeltsVocabularyPage,
  renderVocabularyHub,
} from "../site/js/bec-vocab-page.js";

const bec = JSON.parse(readFileSync(new URL("../site/content/bec.json", import.meta.url)));

const sampleDialogues = [
  { id: "001", theme: "Recruitment and staffing", words: ["vacancy", "staff", "profile"] },
  { id: "002", theme: "Recruitment and staffing", words: ["staff", "candidate"] },
  { id: "009", theme: "Office administration", words: ["shave", "folder"] },
];

const sampleWords = [
  { id: "vacancy", word: "vacancy", source: "vacancy", definition: "an empty job", example: "We have a vacancy.", phonetic: "/ˈveɪkənsi/", synonyms: ["opening"], antonyms: ["none"] },
  { id: "staff", word: "staff", source: "staff", definition: "the people who work somewhere", example: "The staff arrived early.", phonetic: "/stɑːf/", synonyms: ["employees"], antonyms: ["none"] },
  { id: "profile", word: "profile", source: "profile", definition: "a short description", example: "Her profile is strong.", phonetic: "/ˈprəʊfaɪl/", synonyms: ["summary"], antonyms: ["none"] },
  { id: "candidate", word: "candidate", source: "candidate", definition: "a person applying for a job", example: "The candidate arrived.", phonetic: "/ˈkændɪdət/", synonyms: ["applicant"], antonyms: ["none"] },
  { id: "shave", word: "shave", source: "shave", definition: "to cut hair from the face", example: "I need to shave.", phonetic: "/ʃeɪv/", synonyms: ["trim"], antonyms: ["none"] },
  { id: "folder", word: "folder", source: "folder", definition: "a cover for papers", example: "Put it in the folder.", phonetic: "/ˈfəʊldə/", synonyms: ["file"], antonyms: ["none"] },
];

test("BEC learn order follows dictation theme and dialogue order without repeating words", () => {
  const ordered = orderedBecWords(sampleDialogues, sampleWords);
  assert.deepEqual(
    ordered.map((item) => item.id),
    ["vacancy", "staff", "profile", "candidate", "shave", "folder"],
  );
});

test("local test dialogues stay out of the BEC learn order", () => {
  const ordered = orderedBecWords(
    [{ id: "000", theme: "Local test", words: ["folder", "vacancy"] }, ...sampleDialogues],
    sampleWords,
  );
  assert.deepEqual(
    ordered.map((item) => item.id),
    ["vacancy", "staff", "profile", "candidate", "shave", "folder"],
  );
});

test("published BEC words stay in dictation order and every word has a phonetic", () => {
  const ordered = orderedBecWords(bec.dialogues, bec.words);
  assert.equal(ordered.length, bec.words.length);
  assert.equal(ordered[0].source, bec.dialogues[0].words[0]);
  assert.ok(bec.words.every((item) => String(item.phonetic || "").trim()));
});

test("daily word count spreads the full list across days", () => {
  assert.equal(normalizeDailyCount("20", 2073), 20);
  assert.equal(normalizeDailyCount("0", 2073), 20);
  assert.equal(normalizeDailyCount("9999", 6), 6);
  assert.equal(daysToFinish(2073, 20), 104);
  assert.equal(daysToFinish(6, 4), 2);
});

test("Learn shows today's remaining cards and stops at the daily count", () => {
  const ordered = orderedBecWords(sampleDialogues, sampleWords);
  const first = todayLearnState(ordered, {}, 2, "2027-01-02");
  assert.deepEqual(first.todayIds, ["vacancy", "staff"]);
  assert.equal(first.word.id, "vacancy");
  assert.equal(first.doneToday, 0);
  assert.equal(first.remainingToday, 2);

  const afterOne = todayLearnState(
    ordered,
    { learnedIds: ["vacancy"], dayKey: "2027-01-02", todayIds: ["vacancy", "staff"], cardIndex: 1 },
    2,
    "2027-01-02",
  );
  assert.equal(afterOne.word.id, "staff");
  assert.equal(afterOne.doneToday, 1);

  const finished = todayLearnState(
    ordered,
    { learnedIds: ["vacancy", "staff"], dayKey: "2027-01-02", todayIds: ["vacancy", "staff"], cardIndex: 2 },
    2,
    "2027-01-02",
  );
  assert.equal(finished.complete, true);
  assert.equal(finished.word, null);

  const nextDay = todayLearnState(
    ordered,
    { learnedIds: ["vacancy", "staff"], dayKey: "2027-01-02", todayIds: ["vacancy", "staff"], cardIndex: 2 },
    2,
    "2027-01-03",
  );
  assert.deepEqual(nextDay.todayIds, ["profile", "candidate"]);
  assert.equal(nextDay.word.id, "profile");

  const resized = todayLearnState(
    ordered,
    { learnedIds: ["vacancy"], dayKey: "2027-01-02", todayIds: ["vacancy", "staff", "profile", "candidate"], cardIndex: 1 },
    2,
    "2027-01-02",
  );
  assert.deepEqual(resized.todayIds, ["vacancy", "staff"]);
  assert.equal(resized.total, 2);
});

test("Hard and Simple marks move words onto the matching Words sheets", () => {
  const ordered = orderedBecWords(sampleDialogues, sampleWords);
  let progress = normalizeBecVocabProgress({});
  progress = applyWordMark(progress, "staff", "hard");
  progress = applyWordMark(progress, "shave", "simple");
  progress = applyWordMark(progress, "staff", "simple");
  assert.equal(progress.marks.staff, "simple");
  assert.deepEqual(
    wordsForSheet(ordered, progress.marks, "hard").map((item) => item.id),
    [],
  );
  assert.deepEqual(
    wordsForSheet(ordered, progress.marks, "simple").map((item) => item.id),
    ["staff", "shave"],
  );
  assert.equal(wordsForSheet(ordered, progress.marks, "total").length, 6);
});

test("Vocabulary hub shows BEC and IELTS entries", () => {
  const html = renderVocabularyHub({ becCount: 2073, ieltsCount: 589 });
  assert.match(html, /href="#\/vocabulary\/bec"/);
  assert.match(html, /href="#\/vocabulary\/ielts"/);
  assert.match(html, />BEC</);
  assert.match(html, />IELTS</);
  assert.doesNotMatch(html, /Choose the meaning of a word/);
  assert.doesNotMatch(html, /Practice phrases/);
});

test("IELTS vocabulary is an entry only", () => {
  const html = renderIeltsVocabularyPage();
  assert.match(html, /IELTS/);
  assert.match(html, /Coming later/);
  assert.doesNotMatch(html, /data-action="bec-learn-mark"/);
});

test("BEC Learn card shows word details, audio, and Hard or Simple", () => {
  const html = renderBecLearnPage({
    word: sampleWords[0],
    theme: "Recruitment and staffing",
    index: 0,
    total: 2,
    doneToday: 0,
    dailyCount: 2,
    mark: "",
    started: true,
    speakerIcon: "<svg></svg>",
  });
  assert.match(html, /vacancy/);
  assert.match(html, /\/ˈveɪkənsi\//);
  assert.match(html, /an empty job/);
  assert.match(html, /opening/);
  assert.match(html, /We have a vacancy/);
  assert.match(html, /data-action="play-word"/);
  assert.match(html, /data-action="play-example"/);
  assert.match(html, /data-action="bec-learn-mark"[^>]*data-mark="hard"/);
  assert.match(html, /data-action="bec-learn-mark"[^>]*data-mark="simple"/);
});

test("BEC Words page has Total, Hard, and Simple sheets", () => {
  const html = renderBecWordsPage({
    sheet: "total",
    words: sampleWords.slice(0, 2),
    marks: { vacancy: "hard" },
    speakerIcon: "<svg></svg>",
  });
  assert.match(html, /href="#\/vocabulary\/bec\/words"/);
  assert.match(html, /href="#\/vocabulary\/bec\/words\/hard"/);
  assert.match(html, /href="#\/vocabulary\/bec\/words\/simple"/);
  assert.match(html, /data-action="bec-word-mark"[^>]*data-id="vacancy"[^>]*data-mark="hard"/);
  assert.match(html, /data-action="bec-word-mark"[^>]*data-id="staff"[^>]*data-mark="simple"/);
});

test("existing vocabulary practice moves to Review and daily BEC count lives in Settings", () => {
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  const reviewStart = app.indexOf("async function renderReviewHome");
  const reviewEnd = app.indexOf("function defaultAddDate");
  const review = app.slice(reviewStart, reviewEnd);
  const settingsStart = app.indexOf("async function renderSettings");
  const settingsEnd = app.indexOf("function recallBackHref");
  const settings = app.slice(settingsStart, settingsEnd);
  assert.match(review, /href="#\/review\/meaning"/);
  assert.match(review, /href="#\/review\/recall-all"/);
  assert.match(review, /href="#\/review\/phrases"/);
  assert.match(review, /data-action="continue-practice"/);
  assert.match(settings, /becDailyWords/);
  assert.match(settings, /BEC words per day/);
  assert.match(app, /parts\[0\] === "review" && parts\[1\] === "meaning"/);
  assert.match(app, /parts\[0\] === "vocabulary" && parts\[1\] === "bec"/);
  assert.match(app, /parts\[0\] === "vocabulary" && parts\[1\] === "ielts"/);
});

test("BEC Learn opens with Start practice before the popup card", () => {
  const ready = renderBecLearnPage({
    word: sampleWords[0],
    theme: "Recruitment and staffing",
    index: 0,
    total: 2,
    doneToday: 0,
    dailyCount: 2,
    remainingTotal: 6,
    started: false,
    speakerIcon: "<svg></svg>",
  });
  assert.match(ready, /data-action="bec-learn-begin"/);
  assert.match(ready, /Start practice/);
  assert.doesNotMatch(ready, /data-action="bec-learn-mark"/);
  assert.doesNotMatch(ready, /vacancy/);

  const started = renderBecLearnPage({
    word: sampleWords[0],
    theme: "Recruitment and staffing",
    index: 1,
    total: 2,
    doneToday: 0,
    dailyCount: 2,
    remainingTotal: 6,
    started: true,
    speakerIcon: "<svg></svg>",
  });
  assert.match(started, /bec-learn-overlay/);
  assert.match(started, /data-action="bec-learn-back"/);
  assert.match(started, /vacancy/);
  assert.match(started, /data-action="bec-learn-mark"[^>]*data-mark="hard"/);
  assert.match(started, /data-action="bec-learn-mark"[^>]*data-mark="simple"/);
  assert.match(started, /data-action="bec-learn-prev"[^>]*aria-label="Previous"/);
  assert.match(started, /data-action="bec-learn-next"[^>]*aria-label="Next"/);
  assert.doesNotMatch(started, /← Previous/);
  assert.doesNotMatch(started, /Next →/);
  assert.doesNotMatch(started, /Start practice/);
  assert.doesNotMatch(started, /href="#\/vocabulary\/bec\/words"/);
});

test("BEC Learn popup shows only card progress at the top and puts marks between the arrows", () => {
  const html = renderBecLearnPage({
    word: sampleWords[0],
    theme: "Recruitment and staffing",
    index: 5,
    total: 30,
    doneToday: 1,
    dailyCount: 30,
    started: true,
    speakerIcon: "<svg></svg>",
  });
  assert.match(html, /class="bec-learn-progress"[^>]*>6 \/ 30</);
  assert.doesNotMatch(html, /1 of 30 today/);
  assert.doesNotMatch(html, /Recruitment and staffing/);
  assert.doesNotMatch(html, /class="kicker"/);
  assert.match(
    html,
    /data-action="bec-learn-prev"[\s\S]*data-mark="hard"[\s\S]*data-mark="simple"[\s\S]*data-action="bec-learn-next"/,
  );
});

test("BEC Learn synonyms and antonyms wrap onto separate lines", () => {
  const html = renderBecLearnPage({
    word: {
      ...sampleWords[0],
      synonyms: ["opening", "empty post", "job opening"],
      antonyms: ["filled post", "occupied role"],
    },
    theme: "Recruitment and staffing",
    index: 0,
    total: 2,
    started: true,
    speakerIcon: "<svg></svg>",
  });
  assert.match(html, /<ul class="bec-related-list">[\s\S]*<li>opening<\/li>[\s\S]*<li>empty post<\/li>[\s\S]*<li>job opening<\/li>/);
  assert.match(html, /<ul class="bec-related-list">[\s\S]*<li>filled post<\/li>[\s\S]*<li>occupied role<\/li>/);
});

test("BEC Learn popup keeps arrow controls visible and enlarges desktop type", () => {
  const css = readFileSync(new URL("../site/css/app.css", import.meta.url), "utf8");
  assert.match(css, /\.bec-learn-overlay/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /\.bec-learn-actions/);
  assert.match(css, /\.bec-related-list/);
  assert.match(css, /\.bec-learn-card[\s\S]*flex:\s*1/);
  assert.match(css, /@media \(min-width: 721px\)[\s\S]*bec-learn-overlay[\s\S]*110%/);
});

test("BEC Learn does not auto-play the word when opening or switching tabs", () => {
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  const start = app.indexOf("async function renderBecLearn");
  const end = app.indexOf("async function renderBecWords");
  const learn = app.slice(start, end);
  assert.match(learn, /renderBecLearnPage/);
  assert.doesNotMatch(learn, /playClip/);
  assert.doesNotMatch(learn, /autoPlay/);
  assert.doesNotMatch(learn, /isMobileLearnViewport/);
});
