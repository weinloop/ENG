export function wordCount(text) {
  return (String(text || "").match(/[A-Za-z0-9']+/g) || []).length;
}

export function packForDate(packs, dateKey) {
  return (packs || []).find((item) => item.date === dateKey) || null;
}

export function wordBySource(words, source) {
  const key = String(source || "").toLowerCase();
  return (words || []).find((item) => String(item.source || item.word || "").toLowerCase() === key) || null;
}

export function speakingDates(packs, groups) {
  const dates = new Set();
  for (const pack of packs || []) {
    if (pack?.date) dates.add(pack.date);
  }
  for (const group of groups || []) {
    if (group?.date) dates.add(group.date);
  }
  return [...dates].sort((left, right) => right.localeCompare(left));
}

export function resolveSpeakDate(requested, dates, today) {
  const list = dates || [];
  if (requested && list.includes(requested)) return requested;
  if (today && list.includes(today)) return today;
  return list[0] || "";
}

export function buildFallbackPack(dateKey, words) {
  const items = (words || []).slice(0, 10);
  const sentences = items.slice(0, 5).map((item) => item.example || `Please use ${item.word} in a short sentence.`);
  while (sentences.length < 5 && items.length) {
    sentences.push(items[sentences.length % items.length].example);
  }
  let passage = items.map((item) => item.example).join(" ");
  const tokens = passage.match(/[A-Za-z0-9']+/g) || [];
  if (tokens.length > 60) {
    passage = tokens.slice(0, 58).join(" ") + ".";
  }
  return {
    date: dateKey,
    words: items.map((item) => item.source || item.word),
    sentences,
    passage,
    passageWords: wordCount(passage),
    fallback: true,
  };
}
