import test from "node:test";
import assert from "node:assert/strict";
import {
  INTERVALS,
  addMissedQuestion,
  applyReviewResult,
  dueQuestionIds,
  migrateReviewState,
  reviewCounts,
} from "../site/js/review.js";

const NOW = 1_700_000_000_000;

test("review intervals roll from 10 minutes to 1 day, 3 days, and 7 days", () => {
  assert.deepEqual(
    INTERVALS.map((item) => item.id),
    ["10m", "1d", "3d", "7d"],
  );
  assert.equal(INTERVALS[0].ms, 10 * 60 * 1000);
  assert.equal(INTERVALS[1].ms, 24 * 60 * 60 * 1000);
  assert.equal(INTERVALS[2].ms, 3 * 24 * 60 * 60 * 1000);
  assert.equal(INTERVALS[3].ms, 7 * 24 * 60 * 60 * 1000);
});

test("a missed or unsure question enters the 10 minute review bucket", () => {
  const schedule = addMissedQuestion({}, "q-recruit", NOW);
  assert.equal(schedule["q-recruit"].stage, 0);
  assert.equal(schedule["q-recruit"].dueAt, NOW + INTERVALS[0].ms);
  assert.deepEqual(dueQuestionIds(schedule, NOW), []);
  assert.deepEqual(dueQuestionIds(schedule, NOW + INTERVALS[0].ms), ["q-recruit"]);
});

test("a correct 10 minute review moves the question to 1 day", () => {
  const start = addMissedQuestion({}, "q-recruit", NOW);
  const next = applyReviewResult(start, "q-recruit", true, NOW + INTERVALS[0].ms);
  assert.equal(next["q-recruit"].stage, 1);
  assert.equal(next["q-recruit"].dueAt, NOW + INTERVALS[0].ms + INTERVALS[1].ms);
});

test("correct reviews continue from 1 day to 3 days to 7 days", () => {
  let schedule = addMissedQuestion({}, "q-recruit", NOW);
  schedule = applyReviewResult(schedule, "q-recruit", true, NOW + INTERVALS[0].ms);
  schedule = applyReviewResult(schedule, "q-recruit", true, schedule["q-recruit"].dueAt);
  assert.equal(schedule["q-recruit"].stage, 2);
  schedule = applyReviewResult(schedule, "q-recruit", true, schedule["q-recruit"].dueAt);
  assert.equal(schedule["q-recruit"].stage, 3);
});

test("a correct 7 day review leaves the review list", () => {
  let schedule = addMissedQuestion({}, "q-recruit", NOW);
  schedule = applyReviewResult(schedule, "q-recruit", true, NOW + INTERVALS[0].ms);
  schedule = applyReviewResult(schedule, "q-recruit", true, schedule["q-recruit"].dueAt);
  schedule = applyReviewResult(schedule, "q-recruit", true, schedule["q-recruit"].dueAt);
  schedule = applyReviewResult(schedule, "q-recruit", true, schedule["q-recruit"].dueAt);
  assert.equal(schedule["q-recruit"], undefined);
});

test("a wrong review answer stays in or returns to the 10 minute bucket", () => {
  let schedule = addMissedQuestion({}, "q-recruit", NOW);
  schedule = applyReviewResult(schedule, "q-recruit", true, NOW + INTERVALS[0].ms);
  const failedAt = schedule["q-recruit"].dueAt;
  schedule = applyReviewResult(schedule, "q-recruit", false, failedAt);
  assert.equal(schedule["q-recruit"].stage, 0);
  assert.equal(schedule["q-recruit"].dueAt, failedAt + INTERVALS[0].ms);
});

test("review counts are grouped by interval and due questions", () => {
  let schedule = addMissedQuestion({}, "q-a", NOW);
  schedule = addMissedQuestion(schedule, "q-b", NOW);
  schedule = applyReviewResult(schedule, "q-b", true, NOW + INTERVALS[0].ms);
  const counts = reviewCounts(schedule, NOW + INTERVALS[0].ms);
  assert.equal(counts.total, 2);
  assert.equal(counts.due, 1);
  assert.equal(counts.buckets["10m"], 1);
  assert.equal(counts.buckets["1d"], 1);
});

test("old review id lists migrate into the 10 minute bucket", () => {
  const vocab = migrateReviewState({ review: ["q-old"], reviewIndex: 2 }, NOW);
  assert.equal(vocab.reviewSchedule["q-old"].stage, 0);
  assert.equal(vocab.reviewSchedule["q-old"].dueAt, NOW);
  assert.deepEqual(vocab.review, ["q-old"]);
});
