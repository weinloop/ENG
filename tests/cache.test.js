import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  detectTerminal,
  mergePracticeCache,
  parsePracticeCache,
  serializePracticeCache,
} from "../site/js/cache.js";

test("terminal detection labels phone, tablet, and computer", () => {
  assert.equal(detectTerminal({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)", width: 390 }), "Phone");
  assert.equal(detectTerminal({ userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)", width: 820 }), "Tablet");
  assert.equal(detectTerminal({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", width: 1280 }), "Computer");
});

test("practice cache exports and imports as txt", () => {
  const text = serializePracticeCache({
    exportedAt: "2027-01-01T05:40:00.000Z",
    deviceId: "desk-1",
    terminal: "Computer",
    stores: {
      dictationAttempts: {
        items: [{ id: "a", date: "2027-01-01", duration: 12, completedAt: "2027-01-01T05:40:00.000Z", terminal: "Computer" }],
      },
    },
    settings: { theme: "light" },
  });
  assert.match(text, /^English Practice cache/m);
  assert.match(text, /terminal: Computer/);
  const parsed = parsePracticeCache(text);
  assert.equal(parsed.deviceId, "desk-1");
  assert.equal(parsed.stores.dictationAttempts.items[0].id, "a");
});

test("import merges dictation history from another terminal without duplicating", () => {
  const local = {
    stores: {
      "dictation-completed": { dates: ["2027-01-01"] },
      dictationAttempts: {
        items: [{ id: "desk", date: "2027-01-01", duration: 30, completedAt: "2027-01-01T05:00:00.000Z", terminal: "Computer", deviceId: "desk-1" }],
      },
      "speak-learned": { dates: ["2027-01-01"] },
      daily: { "2027-01-01": { answered: { q1: "correct" } } },
    },
    settings: { theme: "light", fontScale: 100 },
  };
  const incoming = {
    stores: {
      "dictation-completed": { dates: ["2026-12-31"] },
      dictationAttempts: {
        items: [
          { id: "phone", date: "2026-12-31", duration: 40, completedAt: "2026-12-31T05:00:00.000Z", terminal: "Phone", deviceId: "phone-1" },
          { id: "desk", date: "2027-01-01", duration: 30, completedAt: "2027-01-01T05:00:00.000Z", terminal: "Computer", deviceId: "desk-1" },
        ],
      },
      "speak-learned": { dates: ["2026-12-31"] },
      daily: { "2027-01-01": { answered: { q2: "wrong" } }, "2026-12-31": { answered: { q3: "correct" } } },
    },
    settings: { theme: "dark", fontScale: 120 },
  };
  const merged = mergePracticeCache(local, incoming);
  assert.deepEqual(merged.stores["dictation-completed"].dates, ["2026-12-31", "2027-01-01"]);
  assert.deepEqual(
    merged.stores.dictationAttempts.items.map((item) => item.id).sort(),
    ["desk", "phone"],
  );
  assert.deepEqual(merged.stores["speak-learned"].dates, ["2026-12-31", "2027-01-01"]);
  assert.equal(merged.stores.daily["2027-01-01"].answered.q1, "correct");
  assert.equal(merged.stores.daily["2027-01-01"].answered.q2, "wrong");
  assert.equal(merged.settings.theme, "light");
  const again = mergePracticeCache(merged, incoming);
  assert.equal(again.stores.dictationAttempts.items.length, 2);
});

test("import merges Write unknown words from another terminal", () => {
  const merged = mergePracticeCache(
    {
      stores: {
        writeWords: {
          items: [{ word: "vacancy", date: "2027-01-02", dialogueId: "001" }],
        },
      },
    },
    {
      stores: {
        writeWords: {
          items: [
            { word: "vacancy", date: "2027-01-02", dialogueId: "001" },
            { word: "job-sharing", date: "2027-01-01", dialogueId: "002" },
          ],
        },
      },
    },
  );
  assert.equal(merged.stores.writeWords.items.length, 2);
});

test("settings page offers cache export and import", () => {
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /data-action="export-cache"/);
  assert.match(app, /data-action="import-cache"/);
  assert.match(app, /english-practice-cache\.txt/);
});
