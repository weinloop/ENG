import { pickDistractors } from "./quiz.js";

function uniqueDefinitionDistractors(target, words, count = 3) {
  const seen = new Set([target.definition]);
  const picked = [];
  for (const item of pickDistractors(target, words, words.length)) {
    if (!item.definition || seen.has(item.definition)) continue;
    seen.add(item.definition);
    picked.push(item);
    if (picked.length === count) break;
  }
  return picked;
}

export function buildMeaningQuiz(words) {
  return (words || []).map((word, index) => {
    const distractors = uniqueDefinitionDistractors(word, words, 3);
    const options = [word.definition, ...distractors.map((item) => item.definition)];
    const start = options.length ? index % options.length : 0;
    return {
      id: `meaning-${word.id}`,
      wordId: word.id,
      reviewId: `q-${word.id}`,
      word: word.word,
      level: word.level,
      answer: word.definition,
      options: options.slice(start).concat(options.slice(0, start)),
      example: word.example || "",
    };
  });
}
