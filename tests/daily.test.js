import test from "node:test";
import assert from "node:assert/strict";
import { dailyCounts, recordDailyResult, todayKey } from "../site/js/daily.js";

const DAY = "2026-12-29";

test("today key uses the China calendar date", () => {
  assert.equal(todayKey(new Date("2026-12-29T15:15:00.000Z")), "2026-12-29");
  assert.equal(todayKey(new Date("2026-12-29T16:15:00.000Z")), "2026-12-30");
});

test("daily counts start at zero for correct, wrong, and skipped", () => {
  assert.deepEqual(dailyCounts({}, DAY), { correct: 0, wrong: 0, skipped: 0 });
});

test("a question is counted once per day even if answered again", () => {
  let store = recordDailyResult({}, "q-recruit", "wrong", DAY);
  store = recordDailyResult(store, "q-recruit", "correct", DAY);
  store = recordDailyResult(store, "q-ideal", "skipped", DAY);
  store = recordDailyResult(store, "q-ideal", "wrong", DAY);
  assert.deepEqual(dailyCounts(store, DAY), { correct: 0, wrong: 1, skipped: 1 });
});

test("counts reset on a new day and keep earlier days in cache", () => {
  let store = recordDailyResult({}, "q-recruit", "correct", DAY);
  store = recordDailyResult(store, "q-recruit", "wrong", "2026-12-30");
  assert.deepEqual(dailyCounts(store, DAY), { correct: 1, wrong: 0, skipped: 0 });
  assert.deepEqual(dailyCounts(store, "2026-12-30"), { correct: 0, wrong: 1, skipped: 0 });
});
