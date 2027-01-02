export const CHINA_TIME_ZONE = "Asia/Shanghai";

function chinaDateTimeParts(now = new Date()) {
  const date = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(date.getTime())) return null;
  const parts = {};
  for (const part of new Intl.DateTimeFormat("en-US", {
    timeZone: CHINA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)) {
    parts[part.type] = part.value;
  }
  return parts;
}

export function todayKey(now = new Date()) {
  const parts = chinaDateTimeParts(now);
  if (!parts) return "";
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function formatChinaDateTime(value) {
  if (!value) return "";
  const parts = chinaDateTimeParts(value);
  if (!parts) return "";
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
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
