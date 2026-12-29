import { readFileSync, writeFileSync } from "node:fs";
import { buildQuiz } from "../site/js/quiz.js";

const wordsPack = JSON.parse(readFileSync(new URL("../site/content/words.json", import.meta.url)));
const quiz = buildQuiz(wordsPack.words).map((item, index) => {
  const rotated = item.options.slice(index % item.options.length).concat(item.options.slice(0, index % item.options.length));
  return { ...item, options: rotated };
});

writeFileSync(
  new URL("../site/content/vocabulary.json", import.meta.url),
  `${JSON.stringify({ version: wordsPack.version, questions: quiz }, null, 2)}\n`,
);

console.log(`Wrote ${quiz.length} vocabulary questions.`);
