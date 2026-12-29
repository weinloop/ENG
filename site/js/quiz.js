function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function blankExample(example, word) {
  const pattern = new RegExp(escapeRegExp(word), "i");
  if (!pattern.test(example)) {
    throw new Error(`Example does not contain the target word: ${word}`);
  }
  return example.replace(pattern, "______");
}

export function pickDistractors(target, words, count = 3) {
  const others = words.filter((item) => item.id !== target.id);
  const samePos = others.filter((item) => item.partOfSpeech === target.partOfSpeech);
  const rest = others.filter((item) => item.partOfSpeech !== target.partOfSpeech);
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
