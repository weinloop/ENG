import { checkDictation } from "./check.js";

export function isPhraseItem(item) {
  const word = String(item?.word || "");
  const source = String(item?.source || "");
  return item?.partOfSpeech === "phrase" || word.includes(" ") || source.includes(" ");
}

export function phraseItems(words) {
  return (words || []).filter((item) => isPhraseItem(item));
}

export function recallAnswers(item) {
  const answers = [item?.word, item?.source].filter(Boolean);
  return [...new Set(answers)];
}

export function checkRecall(input, item) {
  const answers = recallAnswers(item);
  const correct = answers.some((answer) => checkDictation(input, answer).correct);
  return { correct, answer: item?.word || "" };
}
