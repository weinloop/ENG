export const INTERVALS = [
  { id: "10m", label: "10 minutes", ms: 10 * 60 * 1000 },
  { id: "1d", label: "1 day", ms: 24 * 60 * 60 * 1000 },
  { id: "3d", label: "3 days", ms: 3 * 24 * 60 * 60 * 1000 },
  { id: "7d", label: "7 days", ms: 7 * 24 * 60 * 60 * 1000 },
];

function cloneSchedule(schedule) {
  return { ...(schedule || {}) };
}

export function addMissedQuestion(schedule, questionId, now = Date.now()) {
  const next = cloneSchedule(schedule);
  next[questionId] = {
    stage: 0,
    dueAt: now + INTERVALS[0].ms,
  };
  return next;
}

export function removeQuestion(schedule, questionId) {
  const next = cloneSchedule(schedule);
  delete next[questionId];
  return next;
}

export function applyReviewResult(schedule, questionId, correct, now = Date.now()) {
  const next = cloneSchedule(schedule);
  const current = next[questionId];
  if (!correct || !current) {
    return addMissedQuestion(next, questionId, now);
  }
  if (current.stage >= INTERVALS.length - 1) {
    delete next[questionId];
    return next;
  }
  const stage = current.stage + 1;
  next[questionId] = {
    stage,
    dueAt: now + INTERVALS[stage].ms,
  };
  return next;
}

export function dueQuestionIds(schedule, now = Date.now()) {
  return Object.entries(schedule || {})
    .filter(([, item]) => item && item.dueAt <= now)
    .sort((left, right) => left[1].dueAt - right[1].dueAt)
    .map(([id]) => id);
}

export function reviewCounts(schedule, now = Date.now()) {
  const buckets = Object.fromEntries(INTERVALS.map((item) => [item.id, 0]));
  let due = 0;
  for (const item of Object.values(schedule || {})) {
    const interval = INTERVALS[item.stage] || INTERVALS[0];
    buckets[interval.id] += 1;
    if (item.dueAt <= now) due += 1;
  }
  return {
    total: Object.keys(schedule || {}).length,
    due,
    buckets,
  };
}

export function nextDueAt(schedule, now = Date.now()) {
  const upcoming = Object.values(schedule || {})
    .map((item) => item.dueAt)
    .filter((dueAt) => dueAt > now)
    .sort((left, right) => left - right);
  return upcoming[0] || null;
}

export function migrateReviewState(vocab, now = Date.now()) {
  const next = { ...(vocab || {}) };
  const schedule = cloneSchedule(next.reviewSchedule);
  for (const id of next.review || []) {
    if (!schedule[id]) {
      schedule[id] = { stage: 0, dueAt: now };
    }
  }
  next.reviewSchedule = schedule;
  next.review = Object.keys(schedule);
  return next;
}

export function syncReviewIds(vocab) {
  const schedule = vocab.reviewSchedule || {};
  return {
    ...vocab,
    reviewSchedule: schedule,
    review: Object.keys(schedule),
  };
}
