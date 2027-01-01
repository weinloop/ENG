import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  completedDialogueIds,
  dialogueListLabel,
  isDialoguePracticed,
  markDialoguePracticed,
  packForDialogue,
  themeProgress,
  themeSlug,
  themesFromPacks,
} from "../site/js/bec.js";
import {
  renderDialoguePractice,
  renderDictationHistory,
  renderDictationThemeList,
  renderDictationThemes,
} from "../site/js/dictation-page.js";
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
});

test("a theme list uses the dialogue number and title, and marks finished dictation in bold color", () => {
  const html = renderDictationThemeList({
    theme: "Recruitment and staffing",
    dialogues: [
      { id: "001", title: "Filling a vacancy", practiced: false },
      { id: "002", title: "Restructuring the night shift", practiced: true },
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

test("a dialogue practice page has Dictation and Speak tabs for the same dialogue", () => {
  const pack = packForDialogue(bec.dialogues, "002");
  const dictationHtml = renderDialoguePractice({
    pack,
    tab: "dictation",
    words: bec.words,
    dictationHtml: "<section>dictation body</section>",
    speakHtml: "",
  });
  assert.match(dictationHtml, /data-tab="dictation"/);
  assert.match(dictationHtml, /data-tab="speak"/);
  assert.match(dictationHtml, /href="#\/dictation\/002"/);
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

test("theme slugs stay stable for routing", () => {
  assert.equal(themeSlug("Recruitment and staffing"), "recruitment-and-staffing");
  assert.equal(themeSlug("Cross-team office work"), "cross-team-office-work");
});
