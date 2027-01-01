import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { addDays, buildDailyPlan, mergeSchedule, parseDailyWords } from "../site/js/plan.js";

const schedule = JSON.parse(readFileSync(new URL("../site/content/schedule.json", import.meta.url)));

test("30 December plan follows the six review groups", () => {
  const plan = buildDailyPlan(schedule.groups, "2026-12-30");
  assert.deepEqual(
    plan.slots.map((slot) => [slot.id, slot.date, slot.words.length]),
    [
      ["new", "2026-12-30", 10],
      ["yesterday", "2026-12-29", 10],
      ["day3", "2026-12-27", 10],
      ["day7", "2026-12-23", 10],
      ["day14", "2026-12-16", 10],
      ["older", "2026-12-15", 10],
    ],
  );
  assert.deepEqual(plan.slots[0].words, [
    "ransom",
    "monetary",
    "audit",
    "elevate",
    "wrap",
    "liable",
    "in time",
    "chaos",
    "set out",
    "authority",
  ]);
  assert.equal(plan.reviewCount, 50);
});

test("31 December plan follows the six review groups", () => {
  const plan = buildDailyPlan(schedule.groups, "2026-12-31");
  assert.deepEqual(
    plan.slots.map((slot) => [slot.id, slot.date, slot.words.length]),
    [
      ["new", "2026-12-31", 10],
      ["yesterday", "2026-12-30", 10],
      ["day3", "2026-12-28", 10],
      ["day7", "2026-12-24", 10],
      ["day14", "2026-12-17", 10],
      ["older", "2026-12-14", 10],
    ],
  );
  assert.deepEqual(plan.slots[0].words, [
    "hitchhike",
    "bewilder",
    "pathetic",
    "depress",
    "inject",
    "barren",
    "modest",
    "glide",
    "miserable",
    "malice",
  ]);
  assert.equal(plan.reviewCount, 50);
});

test("1 January plan uses the new ten words and yesterday's group", () => {
  const plan = buildDailyPlan(schedule.groups, "2027-01-01");
  assert.deepEqual(plan.slots[0].words, [
    "rival",
    "frost",
    "insulate",
    "ravage",
    "transit",
    "cucumber",
    "blot",
    "innumerable",
    "naval",
    "historic",
  ]);
  assert.equal(plan.slots[1].date, "2026-12-31");
});

test("a newly added day becomes the next day's new words and yesterday review", () => {
  const groups = mergeSchedule(schedule.groups, [
    {
      date: "2027-01-02",
      words: ["alpha", "bravo", "charlie", "delta", "echo", "foxtrot", "golf", "hotel", "india", "juliet"],
    },
  ]);
  const today = buildDailyPlan(groups, "2027-01-02");
  const tomorrow = buildDailyPlan(groups, "2027-01-03");
  assert.equal(today.slots[0].date, "2027-01-02");
  assert.deepEqual(today.slots[0].words.slice(0, 2), ["alpha", "bravo"]);
  assert.equal(today.slots[1].date, "2027-01-01");
  assert.equal(tomorrow.slots[0].missing, true);
  assert.equal(tomorrow.slots[1].date, "2027-01-02");
  assert.equal(tomorrow.slots[2].date, "2026-12-31");
  assert.equal(tomorrow.slots[5].date, "2026-12-11");
});

test("older groups rotate forward by one group each day", () => {
  const first = buildDailyPlan(schedule.groups, "2026-12-30");
  const second = buildDailyPlan(schedule.groups, "2026-12-31");
  assert.equal(first.slots[5].date, "2026-12-15");
  assert.equal(second.slots[5].date, "2026-12-14");
  assert.equal(addDays("2026-12-30", 1), "2026-12-31");
});

test("daily word entry accepts ten word, meaning, and example lines", () => {
  const lines = [
    "ransom | money paid to free a person or thing that is being held | The family refused to pay the ransom.",
    "monetary | relating to money or the money supply | The bank changed its monetary policy.",
    "audit | an official examination of accounts or records | The audit found two missing invoices.",
    "elevate | to raise something to a higher level | The new role will elevate her authority.",
    "wrap | to cover something completely | Please wrap the gift before noon.",
    "liable | legally responsible for something | The firm is liable for the damage.",
    "in time | early enough, or eventually | The doctor arrived in time to help.",
    "chaos | a state of complete disorder | The outage caused chaos in the office.",
    "set out | to start a journey or begin a task | They set out before sunrise.",
    "authority | the power to make decisions or give orders | Only the manager has the authority to approve it.",
  ];
  const parsed = parseDailyWords(lines.join("\n"), "2026-12-30");
  assert.equal(parsed.date, "2026-12-30");
  assert.equal(parsed.entries.length, 10);
  assert.equal(parsed.entries[0].source, "ransom");
  assert.equal(parsed.entries[6].word, "in time");
});

test("daily word entry rejects a list that is not ten complete lines", () => {
  assert.throws(() => parseDailyWords("ransom | money | Pay the ransom.", "2026-12-30"), /10/);
  assert.throws(
    () =>
      parseDailyWords(
        Array.from({ length: 10 }, (_, index) => `word${index} | meaning | The word${index} is here.`).join("\n").replace("word3 | meaning | The word3 is here.", "word3 | meaning"),
        "2026-12-30",
      ),
    /meaning and example/,
  );
});
