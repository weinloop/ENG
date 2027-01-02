export const DEFAULT_BEC_DAILY_WORDS = 20;

export function orderedBecWords(dialogues, words) {
  const bySource = new Map(
    (words || []).map((item) => [String(item.source || item.word || "").toLowerCase(), item]),
  );
  const seen = new Set();
  const ordered = [];
  for (const dialogue of dialogues || []) {
    if (dialogue?.id === "000" || dialogue?.theme === "Local test") continue;
    for (const source of dialogue.words || []) {
      const key = String(source || "").toLowerCase();
      if (!key || seen.has(key)) continue;
      const word = bySource.get(key);
      if (!word) continue;
      seen.add(key);
      ordered.push(word);
    }
  }
  return ordered;
}

export function normalizeDailyCount(value, total = 0) {
  const count = Math.round(Number(value));
  const fallback = DEFAULT_BEC_DAILY_WORDS;
  const next = Number.isFinite(count) && count >= 1 ? count : fallback;
  if (total > 0) return Math.min(next, total);
  return next;
}

export function daysToFinish(total, dailyCount) {
  const size = Math.max(0, Number(total) || 0);
  const daily = normalizeDailyCount(dailyCount, size || DEFAULT_BEC_DAILY_WORDS);
  if (!size) return 0;
  return Math.ceil(size / daily);
}

export function normalizeBecVocabProgress(progress = {}) {
  const marks = {};
  for (const [id, mark] of Object.entries(progress.marks || {})) {
    if (mark === "hard" || mark === "simple") marks[id] = mark;
  }
  return {
    marks,
    learnedIds: [...new Set((progress.learnedIds || []).filter(Boolean))],
    dayKey: String(progress.dayKey || ""),
    todayIds: [...new Set((progress.todayIds || []).filter(Boolean))],
    cardIndex: Math.max(0, Number(progress.cardIndex) || 0),
  };
}

export function applyWordMark(progress, wordId, mark) {
  const next = normalizeBecVocabProgress(progress);
  if (!wordId || (mark !== "hard" && mark !== "simple")) return next;
  next.marks[wordId] = mark;
  return next;
}

export function wordsForSheet(words, marks, sheet) {
  const list = words || [];
  if (sheet === "hard") return list.filter((item) => marks?.[item.id] === "hard");
  if (sheet === "simple") return list.filter((item) => marks?.[item.id] === "simple");
  return list;
}

function wordById(words, id) {
  return (words || []).find((item) => item.id === id) || null;
}

export function ensureTodayLearnProgress(words, progress, dailyCount, dateKey) {
  const next = normalizeBecVocabProgress(progress);
  const ordered = words || [];
  const daily = normalizeDailyCount(dailyCount, ordered.length);
  if (next.dayKey === dateKey && next.todayIds.length) {
    const learned = new Set(next.learnedIds);
    const learnedToday = next.todayIds.filter((id) => learned.has(id));
    const remainingSlots = Math.max(0, daily - learnedToday.length);
    const upcoming = ordered
      .filter((item) => !learned.has(item.id))
      .slice(0, remainingSlots)
      .map((item) => item.id);
    const expected = [...learnedToday, ...upcoming];
    if (next.todayIds.join() !== expected.join()) {
      const currentId = next.todayIds[next.cardIndex];
      next.todayIds = expected;
      const nextIndex = expected.indexOf(currentId);
      next.cardIndex = nextIndex >= 0 ? nextIndex : Math.min(next.cardIndex, expected.length);
    } else {
      next.cardIndex = Math.min(next.cardIndex, next.todayIds.length);
    }
    return next;
  }
  const learned = new Set(next.learnedIds);
  next.dayKey = dateKey;
  next.todayIds = ordered.filter((item) => !learned.has(item.id)).slice(0, daily).map((item) => item.id);
  next.cardIndex = 0;
  return next;
}

export function todayLearnState(words, progress, dailyCount, dateKey) {
  const ordered = words || [];
  const next = ensureTodayLearnProgress(ordered, progress, dailyCount, dateKey);
  const learned = new Set(next.learnedIds);
  const todayWords = next.todayIds.map((id) => wordById(ordered, id)).filter(Boolean);
  const doneToday = todayWords.filter((item) => learned.has(item.id)).length;
  const complete = !todayWords.length || next.cardIndex >= todayWords.length;
  return {
    progress: next,
    todayIds: next.todayIds,
    word: complete ? null : todayWords[next.cardIndex] || null,
    index: complete ? todayWords.length : next.cardIndex,
    total: todayWords.length,
    doneToday,
    remainingToday: Math.max(0, todayWords.length - doneToday),
    complete,
    dailyCount: normalizeDailyCount(dailyCount, ordered.length),
  };
}

export function advanceLearnCard(progress, wordId) {
  const next = normalizeBecVocabProgress(progress);
  if (wordId && !next.learnedIds.includes(wordId)) next.learnedIds.push(wordId);
  next.cardIndex += 1;
  return next;
}

export function moveLearnCard(progress, delta) {
  const next = normalizeBecVocabProgress(progress);
  next.cardIndex = Math.max(0, Math.min(next.todayIds.length, next.cardIndex + delta));
  return next;
}

export function visibleWordList(word) {
  return (word || []).filter((item) => item && String(item).toLowerCase() !== "none");
}
