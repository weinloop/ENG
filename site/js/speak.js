export function wordCount(text) {
  return (String(text || "").match(/[A-Za-z0-9']+/g) || []).length;
}

export function packForDate(packs, dateKey) {
  return (packs || []).find((item) => item.date === dateKey) || null;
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
