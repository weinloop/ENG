const SLOT_DEFS = [
  { id: "new", label: "New words", offset: 0 },
  { id: "yesterday", label: "Yesterday", offset: 1 },
  { id: "day3", label: "3 days ago", offset: 3 },
  { id: "day7", label: "7 days ago", offset: 7 },
  { id: "day14", label: "14 days ago", offset: 14 },
];

const ANCHOR = "2026-12-30";

export function addDays(dateKey, delta) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + delta));
  return next.toISOString().slice(0, 10);
}

export function daysBetween(startKey, endKey) {
  const start = Date.parse(`${startKey}T00:00:00Z`);
  const end = Date.parse(`${endKey}T00:00:00Z`);
  return Math.round((end - start) / 86400000);
}

function groupMap(groups) {
  return new Map((groups || []).map((group) => [group.date, group]));
}

function nearestOnOrBefore(groups, target, used) {
  const candidates = (groups || [])
    .filter((group) => group.date <= target && !used.has(group.date))
    .sort((left, right) => right.date.localeCompare(left.date));
  return candidates[0] || null;
}

function slotFromGroup(def, target, group) {
  if (!group) {
    return {
      id: def.id,
      label: def.label,
      target,
      date: target,
      words: [],
      missing: true,
    };
  }
  return {
    id: def.id,
    label: def.label,
    target,
    date: group.date,
    words: [...group.words],
    missing: false,
    shifted: group.date !== target,
  };
}

export function mergeSchedule(published, localGroups) {
  const byDate = new Map((published || []).map((group) => [group.date, { ...group, words: [...group.words] }]));
  for (const group of localGroups || []) {
    if (!group?.date || !Array.isArray(group.words) || !group.words.length) continue;
    if (byDate.has(group.date)) continue;
    byDate.set(group.date, { date: group.date, words: [...group.words], local: true });
  }
  return [...byDate.values()].sort((left, right) => right.date.localeCompare(left.date));
}

export function buildDailyPlan(groups, dateKey, anchor = ANCHOR) {
  const ordered = [...(groups || [])].sort((left, right) => right.date.localeCompare(left.date));
  const byDate = groupMap(ordered);
  const used = new Set();
  const slots = SLOT_DEFS.map((def) => {
    const target = addDays(dateKey, -def.offset);
    const exact = byDate.get(target);
    const group = exact || (def.id !== "new" && target <= dateKey ? nearestOnOrBefore(ordered, target, used) : null);
    if (group) used.add(group.date);
    return slotFromGroup(def, target, group);
  });

  const olderLimit = addDays(dateKey, -15);
  const anchorOlder = addDays(anchor, -15);
  let index = ordered.findIndex((group) => group.date === anchorOlder);
  if (index < 0) index = ordered.findIndex((group) => group.date <= anchorOlder);
  let olderGroup = null;
  if (index >= 0 && ordered.length) {
    const start = (index + Math.max(0, daysBetween(anchor, dateKey))) % ordered.length;
    for (let step = 0; step < ordered.length; step += 1) {
      const candidate = ordered[(start + step) % ordered.length];
      if (candidate.date <= olderLimit && !used.has(candidate.date)) {
        olderGroup = candidate;
        break;
      }
    }
  }
  slots.push(slotFromGroup({ id: "older", label: "Older group", offset: 15 }, olderLimit, olderGroup));

  const reviewCount = slots.filter((slot) => slot.id !== "new").reduce((total, slot) => total + slot.words.length, 0);
  return {
    date: dateKey,
    slots,
    newCount: slots[0].words.length,
    reviewCount,
    total: slots.reduce((total, slot) => total + slot.words.length, 0),
  };
}

export function parseDailyWords(text, dateKey) {
  const lines = String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length !== 10) {
    throw new Error("Enter exactly 10 lines, one word per line.");
  }
  const entries = lines.map((line, index) => {
    const parts = line.split("|").map((part) => part.trim());
    if (parts.length !== 3 || parts.some((part) => !part)) {
      throw new Error(`Line ${index + 1} needs a word, a meaning and example, separated by |.`);
    }
    const [source, definition, example] = parts;
    if (!example.toLowerCase().includes(source.toLowerCase())) {
      throw new Error(`Line ${index + 1}: the example must contain "${source}".`);
    }
    return {
      source,
      word: source,
      definition,
      example,
      partOfSpeech: source.includes(" ") ? "phrase" : "word",
    };
  });
  const seen = new Set();
  for (const entry of entries) {
    const key = entry.source.toLowerCase();
    if (seen.has(key)) throw new Error(`"${entry.source}" is repeated.`);
    seen.add(key);
  }
  return { date: dateKey, entries, words: entries.map((entry) => entry.source) };
}

export function slugWord(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
