export function tokenize(text) {
  return String(text)
    .replace(/[^\p{L}\p{N}'-]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function normalizeAnswer(text) {
  return tokenize(text)
    .map((word) => word.toLowerCase())
    .join(" ");
}

export function checkDictation(input, answer) {
  return {
    correct: normalizeAnswer(input) === normalizeAnswer(answer),
  };
}

export function partialHint(input, answer) {
  const said = tokenize(input).map((word) => word.toLowerCase());
  const expected = tokenize(answer);
  return expected
    .map((word, index) => (said[index] === word.toLowerCase() ? word : "_____"))
    .join(" ");
}

export function diffTokens(input, answer) {
  const said = tokenize(input);
  const expected = tokenize(answer);
  const length = Math.max(said.length, expected.length);
  const parts = [];
  for (let index = 0; index < length; index += 1) {
    const left = said[index] || "";
    const right = expected[index] || "";
    parts.push({
      expected: right,
      actual: left,
      match: left.toLowerCase() === right.toLowerCase() && Boolean(right),
    });
  }
  return parts;
}
