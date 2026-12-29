export function todayKey(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function recordDailyResult(store, questionId, result, date = todayKey()) {
  const next = { ...(store || {}) };
  const current = next[date] && next[date].answered ? next[date].answered : {};
  if (current[questionId]) {
    next[date] = { answered: { ...current } };
    return next;
  }
  next[date] = {
    answered: {
      ...current,
      [questionId]: result,
    },
  };
  return next;
}

export function dailyCounts(store, date = todayKey()) {
  const answered = (store && store[date] && store[date].answered) || {};
  const counts = { correct: 0, wrong: 0, skipped: 0 };
  for (const result of Object.values(answered)) {
    if (result === "correct" || result === "wrong" || result === "skipped") {
      counts[result] += 1;
    }
  }
  return counts;
}
