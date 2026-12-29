function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function blankExample(example, word) {
  const escaped = escapeRegExp(word);
  const pattern = word.includes(" ")
    ? new RegExp(escaped, "i")
    : new RegExp(`\\b${escaped}\\b`, "i");
  if (!pattern.test(example)) {
    throw new Error(`Example does not contain the target word: ${word}`);
  }
  return example.replace(pattern, "______");
}

function rotate(items, seed) {
  if (!items.length) return items;
  const start = seed % items.length;
  return items.slice(start).concat(items.slice(0, start));
}

function seedFromId(id) {
  return [...String(id)].reduce((total, char) => (total * 33 + char.charCodeAt(0)) >>> 0, 0);
}

export function pickDistractors(target, words, count = 3) {
  const others = words.filter((item) => item.id !== target.id);
  const samePos = rotate(
    others.filter((item) => item.partOfSpeech === target.partOfSpeech),
    seedFromId(target.id),
  );
  const rest = rotate(
    others.filter((item) => item.partOfSpeech !== target.partOfSpeech),
    seedFromId(`${target.id}-rest`),
  );
  return [...samePos, ...rest].slice(0, count);
}

export function buildQuiz(words) {
  return words.map((word) => {
    const distractors = pickDistractors(word, words, 3);
    const options = [word.word, ...distractors.map((item) => item.word)];
    return {
      id: `q-${word.id}`,
      wordId: word.id,
      level: word.level,
      stem: blankExample(word.example, word.word),
      answer: word.word,
      options,
      explanation: word.exampleMeaning,
      definitions: Object.fromEntries(
        [word, ...distractors].map((item) => [item.word, item.definition]),
      ),
    };
  });
}
