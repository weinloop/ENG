import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import {
  completedDialogueIds,
  dialogueListLabel,
  isDialoguePracticed,
  isLocalPracticeHost,
  markDialoguePracticed,
  mergeLocalBecPack,
  packForDialogue,
  practiceDateFromCompletedAt,
  themeProgress,
  themeSlug,
  themesFromPacks,
} from "../site/js/bec.js";
import {
  renderDialoguePractice,
  renderDialogueSpeak,
  renderDictationHistory,
  renderDictationThemeList,
  renderDictationThemes,
} from "../site/js/dictation-page.js";
import { readerWordDetail } from "../site/js/speak.js";
import { mergePracticeCache, parsePracticeCache, serializePracticeCache } from "../site/js/cache.js";
import { filterDictationHistory, normalizeDictationAttempts } from "../site/js/dictation.js";

const bec = JSON.parse(readFileSync(new URL("../site/content/bec.json", import.meta.url)));

test("the BEC pack has 104 workplace dialogues across the source themes", () => {
  assert.equal(bec.dialogues.length, 104);
  assert.equal(bec.words.length, 2073);
  const themes = themesFromPacks(bec.dialogues);
  assert.equal(themes.length, 13);
  assert.equal(themes.find((item) => item.name === "Recruitment and staffing").total, 9);
  assert.equal(themes.find((item) => item.name === "Cross-team office work").total, 23);
  assert.equal(bec.dialogues[0].id, "001");
  assert.equal(bec.dialogues[0].words.length, 20);
  assert.equal(bec.dialogues[103].id, "104");
  assert.equal(bec.dialogues[103].words.length, 13);
  for (const dialogue of bec.dialogues) {
    assert.ok(dialogue.title, dialogue.id);
    assert.doesNotMatch(dialogue.title, /^Dialogue\b/);
    assert.ok(dialogue.lines.length >= 8, dialogue.id);
    const speakers = new Set(dialogue.lines.map((line) => line.speaker));
    assert.equal(speakers.has("andrew"), true, dialogue.id);
    assert.equal(speakers.has("emma"), true, dialogue.id);
  }
});

test("every BEC word has an English definition and a dialogue example", () => {
  for (const word of bec.words) {
    assert.ok(word.id, word.source);
    assert.ok(word.definition, word.source);
    assert.doesNotMatch(word.definition, /[\u4e00-\u9fff]/, word.source);
    assert.ok(word.example, word.source);
  }
});

test("every BEC word has an Oxford-style detail, synonyms, and antonyms", () => {
  const details = [];
  for (const word of bec.words) {
    const detail = String(word.definitionDetail || "").trim();
    const count = detail.split(/\s+/).filter(Boolean).length;
    assert.ok(detail, word.source);
    assert.notEqual(detail, word.definition, word.source);
    assert.doesNotMatch(detail, /[\u4e00-\u9fff]/, word.source);
    assert.ok(count >= 8 && count <= 30, `${word.source}: ${count} words`);
    details.push(detail);

    assert.equal(Array.isArray(word.synonyms), true, word.source);
    assert.ok(word.synonyms.length >= 1 && word.synonyms.length <= 3, word.source);
    for (const item of word.synonyms) {
      assert.equal(typeof item, "string");
      assert.ok(item.trim(), word.source);
      assert.doesNotMatch(item, /[\u4e00-\u9fff]/, word.source);
      assert.notEqual(item.toLowerCase(), word.word.toLowerCase(), word.source);
    }

    assert.equal(Array.isArray(word.antonyms), true, word.source);
    assert.ok(word.antonyms.length >= 1 && word.antonyms.length <= 3, word.source);
    for (const item of word.antonyms) {
      assert.equal(typeof item, "string");
      assert.ok(item.trim(), word.source);
      assert.doesNotMatch(item, /[\u4e00-\u9fff]/, word.source);
    }
    if (word.antonyms.includes("none")) {
      assert.deepEqual(word.antonyms, ["none"], word.source);
    }
  }
  assert.equal(new Set(details).size, details.length);
});

test("a BEC Speak word popup shows the Oxford detail, synonyms, antonyms, example, and pronunciation", () => {
  const word = bec.words.find((item) => item.source === "make redundant") || bec.words[0];
  const html = renderDialogueSpeak({
    pack: packForDialogue(bec.dialogues, "002"),
    words: bec.words,
    wordDialogHtml: readerWordDetail(
      "",
      word.definitionDetail,
      word.synonyms,
      word.antonyms,
      word.example,
      `<button type="button" class="icon-btn" data-action="play-example" data-id="${word.id}" aria-label="Play example">play</button>`,
    ),
  });
  const detail = html.indexOf(word.definitionDetail);
  const synonyms = html.indexOf("Synonyms");
  const antonyms = html.indexOf("Antonyms");
  const example = html.indexOf(word.example);
  const pronunciation = html.indexOf("play-example");
  assert.ok(detail >= 0 && synonyms > detail && antonyms > synonyms && example > antonyms && pronunciation > example);
  assert.match(html, /Synonyms/);
  assert.match(html, /Antonyms/);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  const playExample = app.slice(app.indexOf('if (action === "play-example")'), app.indexOf('if (action === "play-dialogue-line")'));
  assert.match(playExample, /state\.bec\.words\.find/);
  assert.match(app, /audio\/bec\/examples/);
  assert.match(app, /word\.definitionDetail/);
});

test("practiced progress counts only finished dictation dialogues", () => {
  assert.deepEqual(completedDialogueIds(null), []);
  const marked = markDialoguePracticed(["001"], "002");
  assert.deepEqual(marked, ["001", "002"]);
  assert.deepEqual(markDialoguePracticed(marked, "002"), ["001", "002"]);
  assert.equal(isDialoguePracticed(marked, "002"), true);
  assert.equal(isDialoguePracticed(marked, "003"), false);
  const progress = themeProgress(bec.dialogues, marked, "Recruitment and staffing");
  assert.equal(progress.practiced, 2);
  assert.equal(progress.total, 9);
});

test("the dictation home lists themes with practiced over total and keeps History", () => {
  const html = renderDictationThemes({
    themes: [
      { slug: "recruitment-and-staffing", name: "Recruitment and staffing", practiced: 1, total: 9 },
      { slug: "office-administration", name: "Office administration", practiced: 0, total: 5 },
    ],
  });
  assert.match(html, /Recruitment and staffing/);
  assert.match(html, /1\/9/);
  assert.match(html, /0\/5/);
  assert.match(html, /href="#\/dictation\/theme\/recruitment-and-staffing"/);
  assert.match(html, /href="#\/dictation\/history"/);
  assert.match(html, />History</);
  assert.doesNotMatch(html, /Practice date/);
  assert.doesNotMatch(html, /#\/speak/);
  const due = renderDictationThemes({
    themes: [{ slug: "recruitment-and-staffing", name: "Recruitment and staffing", practiced: 1, total: 9 }],
    reviews: [{ id: "001", title: "Filling a vacancy", completedDate: "2027-01-02" }],
  });
  assert.match(due, /Write review/);
  assert.match(due, /href="#\/dictation\/001\/review"/);
  assert.match(due, /001 · Filling a vacancy/);
  assert.match(due, /2027-01-02/);
});

test("a theme list uses the dialogue number and title, and marks finished dictation in bold color", () => {
  const html = renderDictationThemeList({
    theme: "Recruitment and staffing",
    dialogues: [
      { id: "001", title: "Filling a vacancy", writeDone: false, dictationDone: false },
      { id: "002", title: "Restructuring the night shift", writeDone: true, dictationDone: true },
    ],
  });
  assert.match(html, /001 · Filling a vacancy/);
  assert.match(html, /002 · Restructuring the night shift/);
  assert.doesNotMatch(html, /Dialogue 002/);
  assert.doesNotMatch(html, /Practiced/);
  assert.match(html, /class="[^"]*dialogue-done[^"]*"[^>]*>[\s\S]*002 · Restructuring the night shift/);
  assert.doesNotMatch(html, /class="[^"]*dialogue-done[^"]*"[^>]*>[\s\S]*001 · Filling a vacancy/);
  assert.equal(dialogueListLabel({ id: "002", title: "Restructuring the night shift" }), "002 · Restructuring the night shift");
});

test("a theme list shows Write and Dictation progress", () => {
  const html = renderDictationThemeList({
    theme: "Recruitment and staffing",
    dialogues: [
      { id: "001", title: "Filling a vacancy", writeDone: false, dictationDone: false },
      { id: "002", title: "Restructuring the night shift", writeDone: true, dictationDone: false },
      { id: "003", title: "Reviewing a shortlist", writeDone: false, dictationDone: true },
      { id: "004", title: "Cover for leave and retirement", writeDone: true, dictationDone: true, reviewDue: true },
    ],
  });
  assert.match(html, />001 · Filling a vacancy</);
  assert.doesNotMatch(html, /001 · Filling a vacancy \(1\/2\)/);
  assert.match(html, /002 · Restructuring the night shift \(1\/2\)/);
  assert.match(html, /003 · Reviewing a shortlist \(1\/2\)/);
  assert.match(html, />004 · Cover for leave and retirement</);
  assert.doesNotMatch(html, /004 · Cover for leave and retirement \(1\/2\)/);
  assert.match(html, /class="[^"]*dialogue-done[^"]*"[^>]*>[\s\S]*004 · Cover for leave and retirement/);
  assert.doesNotMatch(html, /class="[^"]*dialogue-done[^"]*"[^>]*>[\s\S]*002 · Restructuring the night shift/);
  assert.doesNotMatch(html, /class="[^"]*dialogue-done[^"]*"[^>]*>[\s\S]*003 · Reviewing a shortlist/);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /write-completed/);
  assert.match(app, /writeDone/);
  assert.match(app, /dictationDone/);
  assert.match(html, /href="#\/dictation\/004\/review"/);
  assert.match(html, />Review</);
  assert.doesNotMatch(html, /href="#\/dictation\/001\/review"/);
  assert.match(app, /parts\[2\] === "review"/);
  assert.match(app, /write-review/);
});

test("a dialogue practice page has Write, Dictation, and Speak tabs for the same dialogue", () => {
  const pack = packForDialogue(bec.dialogues, "002");
  const dictationHtml = renderDialoguePractice({
    pack,
    tab: "dictation",
    words: bec.words,
    writeHtml: "",
    dictationHtml: "<section>dictation body</section>",
    speakHtml: "",
  });
  assert.match(dictationHtml, /data-tab="write"/);
  assert.match(dictationHtml, /data-tab="dictation"/);
  assert.match(dictationHtml, /data-tab="speak"/);
  assert.match(dictationHtml, /href="#\/dictation\/002"/);
  assert.match(dictationHtml, /href="#\/dictation\/002\/dictation"/);
  assert.match(dictationHtml, /href="#\/dictation\/002\/speak"/);
  assert.match(dictationHtml, /dictation body/);
  const speakHtml = renderDialoguePractice({
    pack,
    tab: "speak",
    words: bec.words,
    dictationHtml: "",
    speakHtml: "<section>speak body</section>",
  });
  assert.match(speakHtml, /speak body/);
  assert.match(speakHtml, /002 · /);
});

test("dictation history stays newest first and opens the practised dialogue", () => {
  const items = normalizeDictationAttempts([
    {
      id: "older",
      dialogueId: "001",
      title: "Filling a vacancy",
      duration: 20,
      completedAt: "2027-01-01T05:00:00.000Z",
      terminal: "Phone",
    },
    {
      id: "newer",
      dialogueId: "002",
      title: "Restructuring the night shift",
      duration: 40,
      completedAt: "2027-01-01T06:00:00.000Z",
      terminal: "Computer",
    },
  ]);
  assert.deepEqual(
    items.map((item) => item.id),
    ["newer", "older"],
  );
  const html = renderDictationHistory({ items, date: "" });
  const newer = html.indexOf("002 · Restructuring the night shift");
  const older = html.indexOf("001 · Filling a vacancy");
  assert.ok(newer >= 0 && older > newer);
  assert.match(html, /href="#\/dictation\/002"/);
  assert.match(html, /00:40/);
  assert.match(html, /Computer/);
  assert.equal(filterDictationHistory(items, { date: "2027-01-01" }).length, 2);
});

test("cache import merges finished BEC dialogues and dialogue history", () => {
  const text = serializePracticeCache({
    exportedAt: "2027-01-01T06:00:00.000Z",
    deviceId: "desk-1",
    terminal: "Computer",
    stores: {
      "dictation-completed": { ids: ["001"] },
      dictationAttempts: {
        items: [
          {
            id: "desk",
            dialogueId: "001",
            title: "Filling a vacancy",
            duration: 12,
            completedAt: "2027-01-01T06:00:00.000Z",
            terminal: "Computer",
          },
        ],
      },
    },
  });
  const parsed = parsePracticeCache(text);
  assert.deepEqual(parsed.stores["dictation-completed"].ids, ["001"]);
  const merged = mergePracticeCache(
    {
      stores: {
        "dictation-completed": { ids: ["001"] },
        dictationAttempts: {
          items: [
            {
              id: "desk",
              dialogueId: "001",
              title: "Filling a vacancy",
              duration: 12,
              completedAt: "2027-01-01T06:00:00.000Z",
              terminal: "Computer",
            },
          ],
        },
      },
    },
    {
      stores: {
        "dictation-completed": { ids: ["002"], dates: ["2027-01-01"] },
        dictationAttempts: {
          items: [
            {
              id: "phone",
              dialogueId: "002",
              title: "Restructuring the night shift",
              duration: 18,
              completedAt: "2027-01-01T07:00:00.000Z",
              terminal: "Phone",
            },
          ],
        },
      },
    },
  );
  assert.deepEqual(merged.stores["dictation-completed"].ids, ["001", "002"]);
  const writeMerged = mergePracticeCache(
    { stores: { "write-completed": { ids: ["001"] } } },
    { stores: { "write-completed": { ids: ["002"] } } },
  );
  assert.deepEqual(writeMerged.stores["write-completed"].ids, ["001", "002"]);
  const reviewMerged = mergePracticeCache(
    { stores: { "write-review": { items: { "001": { stage: 1, dueAt: 10, completedDate: "2027-01-02" } } } } },
    { stores: { "write-review": { items: { "002": { stage: 0, dueAt: 20, completedDate: "2027-01-03" } } } } },
  );
  assert.equal(reviewMerged.stores["write-review"].items["001"].stage, 1);
  assert.equal(reviewMerged.stores["write-review"].items["002"].completedDate, "2027-01-03");
  const graduatedMerged = mergePracticeCache(
    { stores: { "write-review": { items: { "001": { stage: 3, dueAt: 30, completedDate: "2027-01-02" } }, graduated: [] } } },
    { stores: { "write-review": { items: {}, graduated: ["001"] } } },
  );
  assert.equal(graduatedMerged.stores["write-review"].items["001"], undefined);
  assert.deepEqual(graduatedMerged.stores["write-review"].graduated, ["001"]);
  assert.deepEqual(
    merged.stores.dictationAttempts.items.map((item) => item.id),
    ["phone", "desk"],
  );
});

test("the site navigation keeps Dictation and drops the old Speak entry", () => {
  const index = readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(index, /href="#\/dictation">Dictation</);
  assert.doesNotMatch(index, /href="#\/speak">Speak</);
  assert.match(app, /content\/bec\.json/);
  assert.doesNotMatch(app, /Practice today's spoken English/);
  assert.match(app, /#\/dictation/);
});

test("a completion timestamp maps to the China practice date", () => {
  assert.equal(practiceDateFromCompletedAt("2027-01-01T23:35:00.000Z"), "2027-01-02");
  assert.equal(practiceDateFromCompletedAt("2027-01-01T05:40:00.000Z"), "2027-01-01");
});

test("a local practice host can load a short dialogue that GitHub Pages does not publish", () => {
  assert.equal(isLocalPracticeHost("127.0.0.1"), true);
  assert.equal(isLocalPracticeHost("localhost"), true);
  assert.equal(isLocalPracticeHost("weinloop.github.io"), false);
  const merged = mergeLocalBecPack(
    { words: [{ source: "vacancy" }], dialogues: [{ id: "001", title: "Filling a vacancy" }] },
    { dialogues: [{ id: "000", title: "Local check", theme: "Local test" }] },
  );
  assert.equal(merged.dialogues[0].id, "000");
  assert.equal(merged.dialogues[1].id, "001");
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  const ignore = readFileSync(new URL("../.gitignore", import.meta.url), "utf8");
  const pages = readFileSync(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");
  assert.match(app, /bec-local\.json/);
  assert.match(app, /isLocalPracticeHost/);
  assert.match(ignore, /site\/content\/bec-local\.json/);
  assert.match(ignore, /site\/audio\/bec\/dictation\/000/);
  assert.match(pages, /repo\/site/);
});

test("the local practice dialogue has four short lines, target words, and audio", (t) => {
  const localPath = new URL("../site/content/bec-local.json", import.meta.url);
  if (!existsSync(localPath)) {
    t.skip("local practice dialogue is not published");
    return;
  }
  const local = JSON.parse(readFileSync(localPath, "utf8"));
  const pack = packForDialogue(local.dialogues, "000");
  assert.equal(pack.theme, "Local test");
  assert.equal(pack.lines.length, 4);
  for (const line of pack.lines) {
    const count = String(line.text || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    assert.ok(count >= 5 && count <= 6, `${line.text} has ${count} words`);
    const audio = new URL(`../site/audio/bec/dictation/000/${line.index}.mp3`, import.meta.url);
    assert.equal(existsSync(audio), true, audio.pathname);
    assert.ok(statSync(audio).size > 1000, audio.pathname);
  }
  assert.ok(pack.words.length >= 4);
  for (const source of pack.words) {
    assert.ok(
      bec.words.some((word) => word.source === source),
      source,
    );
    assert.ok(pack.lines.some((line) => line.text.toLowerCase().includes(source.toLowerCase())), source);
  }
  const speak = renderDialogueSpeak({ pack, words: bec.words });
  assert.match(speak, /Target words/);
  assert.match(speak, /vacancy/);
  const practice = renderDialoguePractice({ pack, tab: "write" });
  assert.match(practice, /data-tab="write"/);
  assert.match(practice, /data-tab="dictation"/);
  assert.match(practice, /data-tab="speak"/);
});

test("Dictation comes before Vocabulary and the home page opens Dictation", () => {
  const index = readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  const dictationAt = index.indexOf('href="#/dictation">Dictation<');
  const vocabularyAt = index.indexOf('href="#/vocabulary">Vocabulary<');
  assert.ok(dictationAt >= 0 && vocabularyAt > dictationAt);
  assert.match(app, /if \(!location\.hash\) location\.hash = "#\/dictation"/);
  assert.match(app, /parts\.length === 0[\s\S]*renderDictationHome/);
  assert.match(app, /href === "#\/dictation"/);
  assert.doesNotMatch(app, /if \(!location\.hash\) location\.hash = "#\/vocabulary"/);
});

test("theme slugs stay stable for routing", () => {
  assert.equal(themeSlug("Recruitment and staffing"), "recruitment-and-staffing");
  assert.equal(themeSlug("Cross-team office work"), "cross-team-office-work");
});
