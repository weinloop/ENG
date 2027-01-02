const CACHE_HEADER = "English Practice cache";
const STORE_KEYS = [
  "marks",
  "lexicon",
  "plan",
  "vocabulary",
  "daily",
  "meaning",
  "speak-learned",
  "dictation-completed",
  "write-completed",
  "write-review",
  "dictationAttempts",
  "writeWords",
  "bec-vocab",
];

export function detectTerminal({ userAgent = "", width = 1024 } = {}) {
  const ua = String(userAgent || "");
  const screenWidth = Number(width) || 0;
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "Tablet";
  if (/Mobi|iPhone|iPod|Android/i.test(ua) || (screenWidth > 0 && screenWidth < 768)) return "Phone";
  return "Computer";
}

export function serializePracticeCache(payload = {}) {
  const body = {
    stores: payload.stores || {},
    settings: payload.settings || {},
    notice: payload.notice || "",
  };
  return [
    CACHE_HEADER,
    "format: english-practice-cache",
    "version: 1",
    `exportedAt: ${payload.exportedAt || ""}`,
    `deviceId: ${payload.deviceId || ""}`,
    `terminal: ${payload.terminal || ""}`,
    "",
    JSON.stringify(body, null, 2),
    "",
  ].join("\n");
}

export function parsePracticeCache(text) {
  const source = String(text || "");
  if (!source.includes(CACHE_HEADER)) {
    throw new Error("This file is not an English Practice cache.");
  }
  const start = source.indexOf("{");
  if (start < 0) throw new Error("The cache file has no data.");
  let body;
  try {
    body = JSON.parse(source.slice(start));
  } catch {
    throw new Error("The cache file could not be read.");
  }
  const header = Object.fromEntries(
    source
      .slice(0, start)
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.includes(":"))
      .map((line) => {
        const index = line.indexOf(":");
        return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
      }),
  );
  return {
    exportedAt: header.exportedAt || "",
    deviceId: header.deviceId || "",
    terminal: header.terminal || "",
    stores: body.stores && typeof body.stores === "object" ? body.stores : {},
    settings: body.settings && typeof body.settings === "object" ? body.settings : {},
    notice: body.notice || "",
  };
}

function uniqueSorted(values) {
  return [...new Set((values || []).filter(Boolean))].sort();
}

function attemptKey(item, index) {
  if (item?.id) return String(item.id);
  return [item?.date || "", item?.completedAt || "", item?.duration || 0, item?.deviceId || item?.terminal || "", index].join("|");
}

function mergeWriteWords(localItems, incomingItems) {
  const merged = new Map();
  for (const item of [...(incomingItems || []), ...(localItems || [])]) {
    if (!item?.word || !item?.date) continue;
    merged.set([item.date, String(item.word).toLowerCase(), item.dialogueId || ""].join("|"), item);
  }
  return [...merged.values()].sort((left, right) => String(right.date).localeCompare(String(left.date)));
}

function mergeBecVocab(localStore, incomingStore) {
  const left = localStore || {};
  const right = incomingStore || {};
  return {
    marks: { ...(right.marks || {}), ...(left.marks || {}) },
    learnedIds: uniqueSorted([...(left.learnedIds || []), ...(right.learnedIds || [])]),
    dayKey: left.dayKey || right.dayKey || "",
    todayIds: (left.todayIds && left.todayIds.length ? left.todayIds : right.todayIds) || [],
    cardIndex: Math.max(Number(left.cardIndex) || 0, Number(right.cardIndex) || 0),
  };
}

function mergeWriteReview(localStore, incomingStore) {
  const graduated = uniqueSorted([...(localStore?.graduated || []), ...(incomingStore?.graduated || [])]);
  const items = { ...(localStore?.items || {}) };
  for (const [id, item] of Object.entries(incomingStore?.items || {})) {
    const current = items[id];
    if (!current || Number(item?.stage) > Number(current.stage) || (Number(item?.stage) === Number(current.stage) && Number(item?.dueAt) >= Number(current.dueAt))) {
      items[id] = item;
    }
  }
  for (const id of graduated) delete items[id];
  return { items, graduated };
}

function mergeAttempts(localItems, incomingItems) {
  const merged = new Map();
  [...(incomingItems || []), ...(localItems || [])].forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    merged.set(attemptKey(item, index), item);
  });
  return [...merged.values()].sort((left, right) => String(right.completedAt || "").localeCompare(String(left.completedAt || "")));
}

function mergeDaily(local, incoming) {
  const next = { ...(incoming || {}) };
  for (const [date, value] of Object.entries(local || {})) {
    next[date] = {
      answered: {
        ...((incoming || {})[date]?.answered || {}),
        ...(value?.answered || {}),
      },
    };
  }
  return next;
}

function mergePlan(local, incoming) {
  const next = { ...(incoming || {}) };
  for (const [date, value] of Object.entries(local || {})) {
    next[date] = {
      done: uniqueSorted([...(next[date]?.done || []), ...(value?.done || [])]),
    };
  }
  return next;
}

function mergeLexicon(local, incoming) {
  const words = new Map();
  for (const word of [...(incoming?.words || []), ...(local?.words || [])]) {
    if (word?.id) words.set(word.id, word);
  }
  const groups = new Map();
  for (const group of [...(incoming?.groups || []), ...(local?.groups || [])]) {
    if (group?.date) groups.set(group.date, group);
  }
  return {
    words: [...words.values()],
    groups: [...groups.values()].sort((left, right) => String(left.date).localeCompare(String(right.date))),
  };
}

function mergeVocabulary(local, incoming) {
  const left = local || {};
  const right = incoming || {};
  const reviewSchedule = { ...(right.reviewSchedule || {}) };
  for (const [id, item] of Object.entries(left.reviewSchedule || {})) {
    const current = reviewSchedule[id];
    if (!current || (item?.stage || 0) > (current.stage || 0) || ((item?.stage || 0) === (current.stage || 0) && (item?.dueAt || 0) >= (current.dueAt || 0))) {
      reviewSchedule[id] = item;
    }
  }
  return {
    ...right,
    ...left,
    index: Math.max(Number(left.index) || 0, Number(right.index) || 0),
    reviewIndex: Math.max(Number(left.reviewIndex) || 0, Number(right.reviewIndex) || 0),
    seen: uniqueSorted([...(left.seen || []), ...(right.seen || [])]),
    review: uniqueSorted([...(left.review || []), ...(right.review || [])]),
    reviewSchedule,
  };
}

export function mergePracticeCache(local = {}, incoming = {}) {
  const localStores = local.stores || {};
  const incomingStores = incoming.stores || {};
  const stores = {};
  for (const key of STORE_KEYS) {
    if (localStores[key] != null) stores[key] = localStores[key];
    else if (incomingStores[key] != null) stores[key] = incomingStores[key];
  }
  stores.marks = { ids: uniqueSorted([...(localStores.marks?.ids || []), ...(incomingStores.marks?.ids || [])]) };
  stores.lexicon = mergeLexicon(localStores.lexicon, incomingStores.lexicon);
  stores.plan = mergePlan(localStores.plan, incomingStores.plan);
  stores.vocabulary = mergeVocabulary(localStores.vocabulary, incomingStores.vocabulary);
  stores.daily = mergeDaily(localStores.daily, incomingStores.daily);
  stores.meaning = {
    index: Math.max(Number(localStores.meaning?.index) || 0, Number(incomingStores.meaning?.index) || 0),
  };
  stores["speak-learned"] = {
    dates: uniqueSorted([...(localStores["speak-learned"]?.dates || []), ...(incomingStores["speak-learned"]?.dates || [])]),
  };
  stores["dictation-completed"] = {
    ids: uniqueSorted([
      ...(localStores["dictation-completed"]?.ids || []),
      ...(incomingStores["dictation-completed"]?.ids || []),
    ]),
    dates: uniqueSorted([
      ...(localStores["dictation-completed"]?.dates || []),
      ...(incomingStores["dictation-completed"]?.dates || []),
    ]),
  };
  stores["write-completed"] = {
    ids: uniqueSorted([
      ...(localStores["write-completed"]?.ids || []),
      ...(incomingStores["write-completed"]?.ids || []),
    ]),
  };
  stores["write-review"] = mergeWriteReview(localStores["write-review"], incomingStores["write-review"]);
  stores.dictationAttempts = {
    items: mergeAttempts(localStores.dictationAttempts?.items, incomingStores.dictationAttempts?.items),
  };
  stores.writeWords = {
    items: mergeWriteWords(localStores.writeWords?.items, incomingStores.writeWords?.items),
  };
  stores["bec-vocab"] = mergeBecVocab(localStores["bec-vocab"], incomingStores["bec-vocab"]);
  return {
    stores,
    settings: { ...(local.settings || {}) },
    notice: local.notice === "dismissed" || incoming.notice === "dismissed" ? "dismissed" : local.notice || incoming.notice || "",
  };
}

export { STORE_KEYS };
