import { becWordBySource } from "./bec.js";

const WORD_CHAR = /[A-Za-z0-9]/;
const REQUIRED_MARK = /['’\-]/;
const SKIPPABLE = /[.,!?;:"“”‘()[\]{}…]/;

function normalizeMark(char) {
  return char === "’" ? "'" : char;
}

function isWordChar(char) {
  return WORD_CHAR.test(char) || REQUIRED_MARK.test(char);
}

function isSkippable(char) {
  return SKIPPABLE.test(char);
}

function skipWhile(target, index, predicate) {
  let next = index;
  while (next < target.length && predicate(target[next])) next += 1;
  return next;
}

export function dialoguePracticeTab(part) {
  if (part === "speak") return "speak";
  if (part === "dictation" || part === "result") return "dictation";
  return "write";
}

function writeCharMatches(expected, typed) {
  if (!expected || typed == null) return false;
  if (WORD_CHAR.test(expected)) return expected.toLowerCase() === String(typed).toLowerCase();
  if (REQUIRED_MARK.test(expected)) return normalizeMark(expected) === normalizeMark(typed);
  return expected === typed;
}

function writeTypingComplete(target, typed, index) {
  if (index < target.length) return false;
  return [...target].every((char, position) => {
    if (char === " " || isSkippable(char)) return true;
    return writeCharMatches(char, typed[position]);
  });
}

export function createWriteTyping(target) {
  const text = String(target || "");
  return {
    target: text,
    index: 0,
    typed: Array(text.length).fill(null),
    error: false,
    complete: text.length === 0,
  };
}

export function applyWriteKey(state, key) {
  if (!state || state.complete) return state;
  const target = state.target;
  let index = state.index;
  const typed = Array.isArray(state.typed) ? [...state.typed] : Array(target.length).fill(null);
  const next = { ...state, typed, error: false };

  if (key === "Backspace") {
    if (index <= 0) return next;
    index -= 1;
    typed[index] = null;
    while (index > 0 && (target[index] === " " || isSkippable(target[index])) && typed[index] == null) {
      index -= 1;
      typed[index] = null;
    }
    next.index = index;
    next.typed = typed;
    next.complete = false;
    return next;
  }

  if (typeof key !== "string" || !key) return next;

  if (key === " ") {
    if (index < target.length && (isSkippable(target[index]) || target[index] === " ")) {
      const end = skipWhile(target, index, (char) => isSkippable(char) || char === " ");
      for (let position = index; position < end; position += 1) typed[position] = target[position];
      next.index = end;
      next.typed = typed;
      next.complete = writeTypingComplete(target, typed, end);
      return next;
    }
    next.error = true;
    return next;
  }

  if (key.length !== 1) return next;
  if (index >= target.length) return next;

  if (target[index] === " " || isSkippable(target[index])) {
    if (key === target[index]) {
      typed[index] = key;
      index += 1;
      next.index = index;
      next.typed = typed;
      next.complete = writeTypingComplete(target, typed, index);
      return next;
    }
  }

  typed[index] = key;
  const matched = writeCharMatches(target[index], key);
  index += 1;
  next.index = index;
  next.typed = typed;
  next.error = !matched;
  next.complete = writeTypingComplete(target, typed, index);
  return next;
}

export function typeWriteText(input, target, state) {
  let next = state ? { ...state } : createWriteTyping(target);
  for (const key of String(input || "")) next = applyWriteKey(next, key);
  return next;
}

export function writeTypingChars(state) {
  const target = String(state?.target || "");
  const index = Number(state?.index) || 0;
  const typed = Array.isArray(state?.typed) ? state.typed : [];
  return [...target].map((char, position) => {
    let status = "pending";
    if (position < index) {
      status = char === " " || isSkippable(char) || writeCharMatches(char, typed[position]) ? "done" : "wrong";
    } else if (position === index) status = "current";
    return { char, status };
  });
}

export function writeLineWords(text) {
  return String(text || "").match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || [];
}

export function writeSentenceTokens(text) {
  return String(text || "").match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*|[^A-Za-z0-9]+/g)?.map((value) => ({
    text: value,
    word: /[A-Za-z0-9]/.test(value) ? value : "",
  })) || [];
}

function chunkWriteWords(words) {
  const chunks = [];
  let index = 0;
  while (index < words.length) {
    const left = words.length - index;
    let size = 3;
    if (left === 1) size = 1;
    else if (left === 2 || left === 4) size = 2;
    else size = Math.min(3, left);
    chunks.push(words.slice(index, index + size).join(" "));
    index += size;
  }
  return chunks;
}

function writeLinePhrasesInClause(text, sources = []) {
  const words = writeLineWords(text);
  const phrases = [...(sources || [])]
    .map((item) => String(item || "").trim())
    .filter((item) => item.includes(" ") || item.includes("-"))
    .sort((left, right) => right.length - left.length);
  const used = new Array(words.length).fill(false);
  const spans = [];
  for (const phrase of phrases) {
    const parts = writeLineWords(phrase);
    if (parts.length < 1) continue;
    for (let start = 0; start <= words.length - parts.length; start += 1) {
      if (used.slice(start, start + parts.length).some(Boolean)) continue;
      const match = parts.every((part, offset) => words[start + offset].toLowerCase() === part.toLowerCase());
      if (!match) continue;
      for (let offset = 0; offset < parts.length; offset += 1) used[start + offset] = true;
      spans.push({ start, text: words.slice(start, start + parts.length).join(" ") });
    }
  }
  const chunks = [];
  let index = 0;
  while (index < words.length) {
    const span = spans.find((item) => item.start === index);
    if (span) {
      chunks.push(span.text);
      index += writeLineWords(span.text).length;
      continue;
    }
    let end = index;
    while (end < words.length && !used[end]) end += 1;
    chunks.push(...chunkWriteWords(words.slice(index, end)));
    index = end;
  }
  return chunks;
}

export function writeLinePhrases(text, sources = []) {
  return String(text || "")
    .split(/(?<=[.,!?;:])\s+/)
    .flatMap((clause) => writeLinePhrasesInClause(clause, sources));
}

export function writeLinePhraseAfter(text, sources = []) {
  const phrases = writeLinePhrases(text, sources);
  const source = String(text || "");
  let cursor = 0;
  return phrases.map((phrase) => {
    for (const word of writeLineWords(phrase)) {
      const at = source.toLowerCase().indexOf(word.toLowerCase(), cursor);
      if (at < 0) continue;
      cursor = at + word.length;
    }
    const gap = source.slice(cursor).match(/^[^A-Za-z0-9]*/)?.[0] || "";
    cursor += gap.length;
    return gap.replace(/\s+/g, "");
  });
}

export function shuffleWriteWords(words, random = Math.random) {
  const next = [...(words || [])];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  if (next.length > 1 && next.every((word, index) => word === words[index])) {
    [next[0], next[1]] = [next[1], next[0]];
  }
  return next;
}

export function createWriteUnscramble(text, random = Math.random, sources = []) {
  const phrases = writeLinePhrases(text, sources);
  return {
    phrases,
    after: writeLinePhraseAfter(text, sources),
    words: phrases,
    remaining: shuffleWriteWords(phrases, random),
    placed: [],
    error: false,
    wrong: "",
    complete: phrases.length === 0,
  };
}

export function chooseWriteUnscramble(state, word) {
  if (!state || state.complete) return state;
  const expected = state.phrases[state.placed.length];
  if (word !== expected) return { ...state, error: true, wrong: word };
  const remaining = [...state.remaining];
  const at = remaining.indexOf(word);
  if (at >= 0) remaining.splice(at, 1);
  const placed = [...state.placed, word];
  return {
    ...state,
    remaining,
    placed,
    error: false,
    wrong: "",
    complete: placed.length >= state.phrases.length,
  };
}

export function typeWriteUnscrambleLetter(state, letter) {
  if (!state || state.complete) return state;
  const expected = state.phrases[state.placed.length] || "";
  if (!expected || expected[0].toLowerCase() !== String(letter || "").toLowerCase()) {
    const wrong = (state.remaining || []).find((item) => item[0].toLowerCase() === String(letter || "").toLowerCase()) || "";
    return { ...state, error: true, wrong };
  }
  return chooseWriteUnscramble(state, expected);
}

export function writeUnscrambleText(state) {
  return (state?.placed || [])
    .map((phrase, index) => `${phrase}${state?.after?.[index] || ""}`)
    .join(" ");
}

export function writePickItems(text) {
  return [...new Set(writeLineWords(text))];
}

function writeWordKey(item) {
  return [item?.date || "", String(item?.word || "").toLowerCase(), item?.dialogueId || ""].join("|");
}

export function addWriteUnknownWords(items, { words = [], date = "", dialogueId = "" } = {}) {
  const next = [...(Array.isArray(items) ? items : [])];
  const seen = new Set(next.map(writeWordKey));
  for (const word of words) {
    const entry = {
      word: String(word || "").trim(),
      date: String(date || ""),
      dialogueId: String(dialogueId || "").padStart(3, "0"),
    };
    if (!entry.word || !entry.date) continue;
    const key = writeWordKey(entry);
    if (seen.has(key)) continue;
    seen.add(key);
    next.push(entry);
  }
  return next;
}

export function groupWriteWordsByDate(items, date = "") {
  const groups = new Map();
  for (const item of items || []) {
    if (!item?.word || !item?.date) continue;
    if (date && item.date !== date) continue;
    if (!groups.has(item.date)) groups.set(item.date, []);
    groups.get(item.date).push(item);
  }
  return [...groups.entries()]
    .sort((left, right) => right[0].localeCompare(left[0]))
    .map(([groupDate, words]) => ({
      date: groupDate,
      words: [...words].sort((left, right) => left.word.localeCompare(right.word)),
    }));
}

function phrasePattern(phrase) {
  const escaped = String(phrase || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^A-Za-z0-9])(${escaped})(?=$|[^A-Za-z0-9])`, "i");
}

function lineHasPhrase(text, phrase) {
  return phrasePattern(phrase).test(String(text || ""));
}

function blankPhrase(text, phrase) {
  return String(text || "").replace(phrasePattern(phrase), (_, prefix) => `${prefix}______`);
}

function fallbackClozeWord(text) {
  const words = writeLineWords(text).filter((word) => word.length > 3);
  return words.sort((left, right) => right.length - left.length)[0] || writeLineWords(text)[0] || "";
}

export function writeHelpItems(text, sources, becWords) {
  const items = [];
  for (const source of sources || []) {
    const word = becWordBySource(becWords, source);
    if (!word || !lineHasPhrase(text, word.source)) continue;
    items.push({
      id: word.id,
      source: word.source,
      definition: word.definition,
    });
  }
  return items;
}

export function buildWriteCloze(pack, becWords, random = Math.random) {
  const sources = pack?.words || [];
  return (pack?.lines || []).map((line, index) => {
    const hits = sources.filter((source) => lineHasPhrase(line.text, source));
    const answer = hits[0] || fallbackClozeWord(line.text);
    const pool = sources.filter((source) => source.toLowerCase() !== String(answer).toLowerCase());
    const distractors = shuffleWriteWords(pool, random).slice(0, 2);
    const options = shuffleWriteWords([answer, ...distractors], random);
    return {
      index,
      stem: blankPhrase(line.text, answer),
      answer,
      options,
      text: line.text,
    };
  });
}

export function scoreWriteCloze(questions, answers) {
  const wrongIndexes = [];
  (questions || []).forEach((question, index) => {
    if (String(answers?.[index] || "") !== String(question.answer || "")) wrongIndexes.push(question.index ?? index);
  });
  return {
    correctCount: (questions || []).length - wrongIndexes.length,
    wrongIndexes,
  };
}

export function writeAutoPlayOnRender({ phase = "", fromNavigation = false, skipAutoPlay = false } = {}) {
  return phase === "listen" && !fromNavigation && !skipAutoPlay;
}

export function writePracticeFocus(phase) {
  return phase === "listen" || phase === "type" || phase === "unscramble" || phase === "review";
}

export function writeProgressIndex(session) {
  return Math.max(Number(session?.progressIndex) || 0, Number(session?.index) || 0);
}

export function writeCanGoPrevious(session) {
  const index = Number(session?.index) || 0;
  if (index <= 0) return false;
  return Boolean(session?.heard) || writeProgressIndex(session) > 0;
}

export function writeCanGoNext(session) {
  return (Number(session?.index) || 0) < writeProgressIndex(session);
}

export function beginWritePractice(session, pack) {
  const line = currentWriteLine(pack, session);
  return {
    ...session,
    phase: "listen",
    typing: session?.typing || createWriteTyping(line?.text || ""),
    skipAutoPlay: false,
    fromNavigation: false,
  };
}

export function writeSpaceSkipsPunctuation(state) {
  if (!state) return false;
  const char = state.target?.[state.index] || "";
  return char === " " || SKIPPABLE.test(char);
}

export const WRITE_REVIEW_INTERVALS = [
  { id: "today", days: 0 },
  { id: "1d", days: 1 },
  { id: "3d", days: 3 },
  { id: "7d", days: 7 },
];

function writeReviewKey(dialogueId) {
  return String(dialogueId || "").padStart(3, "0");
}

export function addWriteReview(schedule, dialogueId, { now = Date.now(), date = "" } = {}) {
  const next = { ...(schedule || {}) };
  const key = writeReviewKey(dialogueId);
  if (!/^\d{3}$/.test(key) || next[key]) return next;
  next[key] = {
    stage: 0,
    dueAt: now,
    completedDate: date,
  };
  return next;
}

export function applyWriteReviewResult(schedule, dialogueId, correct, now = Date.now()) {
  const next = { ...(schedule || {}) };
  const key = writeReviewKey(dialogueId);
  const current = next[key];
  if (!current) return next;
  if (!correct) {
    next[key] = { ...current, stage: 0, dueAt: now };
    return next;
  }
  if (current.stage >= WRITE_REVIEW_INTERVALS.length - 1) {
    delete next[key];
    return next;
  }
  const stage = current.stage + 1;
  next[key] = {
    ...current,
    stage,
    dueAt: now + WRITE_REVIEW_INTERVALS[stage].days * 24 * 60 * 60 * 1000,
  };
  return next;
}

export function missingWriteReviewIds(schedule, completedIds, graduated = []) {
  const done = new Set((graduated || []).map((id) => writeReviewKey(id)));
  return [...new Set((completedIds || []).map((id) => writeReviewKey(id)))]
    .filter((id) => /^\d{3}$/.test(id) && !schedule?.[id] && !done.has(id))
    .sort((left, right) => left.localeCompare(right));
}

export function dueWriteReviewIds(schedule, now = Date.now()) {
  return Object.entries(schedule || {})
    .filter(([, item]) => item && item.dueAt <= now)
    .sort((left, right) => left[1].dueAt - right[1].dueAt || left[0].localeCompare(right[0]))
    .map(([id]) => id);
}

export function createWriteSession(pack, random = Math.random) {
  const line = pack?.lines?.[0];
  return {
    dialogueId: pack?.id || "",
    index: 0,
    progressIndex: 0,
    phase: "ready",
    typing: createWriteTyping(line?.text || ""),
    unscramble: null,
    selectedWords: [],
    lineIndexes: (pack?.lines || []).map((_, index) => index),
    retry: false,
    cloze: null,
    answers: {},
    result: null,
    playing: false,
    heard: false,
    skipAutoPlay: true,
    fromNavigation: true,
    review: false,
    random,
  };
}

export function currentWriteLine(pack, session) {
  const lineIndex = session?.lineIndexes?.[session.index] ?? session?.index ?? 0;
  return pack?.lines?.[lineIndex] || null;
}

export function startWriteTyping(session, pack) {
  const line = currentWriteLine(pack, session);
  return {
    ...session,
    phase: "type",
    typing: createWriteTyping(line?.text || ""),
    skipAutoPlay: true,
  };
}

export function retreatWriteLine(session, pack) {
  const nextIndex = Math.max(0, (session?.index || 0) - (session?.index > 0 ? 1 : 0));
  const lineIndex = session?.lineIndexes?.[nextIndex] ?? nextIndex;
  const line = pack?.lines?.[lineIndex];
  return {
    ...session,
    index: nextIndex,
    progressIndex: writeProgressIndex(session),
    phase: "listen",
    typing: createWriteTyping(line?.text || ""),
    unscramble: null,
    selectedWords: [],
    heard: false,
    playing: false,
    skipAutoPlay: true,
  };
}

export function advanceWriteReviewLine(session, pack) {
  const progressIndex = writeProgressIndex(session);
  if ((session?.index || 0) >= progressIndex) {
    return { ...session, progressIndex };
  }
  const nextIndex = (session.index || 0) + 1;
  const lineIndex = session?.lineIndexes?.[nextIndex] ?? nextIndex;
  const line = pack?.lines?.[lineIndex];
  return {
    ...session,
    index: nextIndex,
    progressIndex,
    phase: "listen",
    typing: createWriteTyping(line?.text || ""),
    unscramble: null,
    selectedWords: [],
    heard: false,
    playing: false,
    skipAutoPlay: true,
  };
}

export function skipWriteUnscramble(session) {
  if (session?.phase !== "unscramble") return session;
  return {
    ...session,
    phase: "review",
    selectedWords: [],
  };
}

export function skipWriteReview(session, pack, becWords) {
  if (session?.phase !== "review") return session;
  return finishWriteLine({ ...session, selectedWords: [] }, pack, becWords);
}

export function startWriteUnscramble(session, pack) {
  const line = currentWriteLine(pack, session);
  return {
    ...session,
    phase: "unscramble",
    unscramble: createWriteUnscramble(line?.text || "", session.random, pack?.words || []),
    selectedWords: [],
  };
}

export function finishWriteLine(session, pack, becWords) {
  const nextIndex = session.index + 1;
  if (nextIndex < session.lineIndexes.length) {
    const line = pack.lines[session.lineIndexes[nextIndex]];
    return {
      ...session,
      index: nextIndex,
      progressIndex: Math.max(writeProgressIndex(session), nextIndex),
      phase: "listen",
      typing: createWriteTyping(line?.text || ""),
      unscramble: null,
      selectedWords: [],
      heard: false,
      skipAutoPlay: false,
    };
  }
  const lines = session.lineIndexes.map((lineIndex) => pack.lines[lineIndex]);
  const cloze = buildWriteCloze({ ...pack, lines }, becWords, session.random).map((question, offset) => ({
    ...question,
    index: session.lineIndexes[offset],
  }));
  return {
    ...session,
    phase: "cloze",
    cloze,
    answers: {},
  };
}
