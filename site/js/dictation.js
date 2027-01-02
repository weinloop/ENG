const CLEAN_TO_CANONICAL = {
  donot: "do_not",
  dont: "do_not",
  doesnot: "does_not",
  doesnt: "does_not",
  didnot: "did_not",
  didnt: "did_not",
  isnot: "is_not",
  isnt: "is_not",
  arenot: "are_not",
  arent: "are_not",
  wasnot: "was_not",
  wasnt: "was_not",
  werenot: "were_not",
  werent: "were_not",
  havenot: "have_not",
  havent: "have_not",
  hasnot: "has_not",
  hasnt: "has_not",
  hadnot: "had_not",
  hadnt: "had_not",
  willnot: "will_not",
  wont: "will_not",
  wouldnot: "would_not",
  wouldnt: "would_not",
  couldnot: "could_not",
  couldnt: "could_not",
  shouldnot: "should_not",
  shouldnt: "should_not",
  cannot: "cannot",
  cant: "cannot",
  iam: "i_am",
  im: "i_am",
  youare: "you_are",
  youre: "you_are",
  weare: "we_are",
  were: "we_are",
  theyare: "they_are",
  theyre: "they_are",
  itis: "it_is",
  its: "it_is",
  thatis: "that_is",
  thats: "that_is",
  whatis: "what_is",
  whats: "what_is",
  whois: "who_is",
  whos: "who_is",
  thereis: "there_is",
  theres: "there_is",
  hereis: "here_is",
  heres: "here_is",
  ihave: "i_have",
  ive: "i_have",
  youhave: "you_have",
  youve: "you_have",
  wehave: "we_have",
  weve: "we_have",
  theyhave: "they_have",
  theyve: "they_have",
  iwill: "i_will",
  ill: "i_will",
  youwill: "you_will",
  youll: "you_will",
  wewill: "we_will",
  well: "we_will",
  theywill: "they_will",
  theyll: "they_will",
  iwould: "i_would",
  id: "i_would",
  youwould: "you_would",
  youd: "you_would",
  wewould: "we_would",
  wed: "we_would",
  theywould: "they_would",
  theyd: "they_would",
};

const WORD_TO_NUM = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
  thousand: 1000,
};

const NUM_WORDS_ORDERED = [
  "thousand",
  "hundred",
  "ninety",
  "eighty",
  "seventy",
  "sixty",
  "fifty",
  "forty",
  "thirty",
  "twenty",
  "nineteen",
  "eighteen",
  "seventeen",
  "sixteen",
  "fifteen",
  "fourteen",
  "thirteen",
  "twelve",
  "eleven",
  "ten",
  "nine",
  "eight",
  "seven",
  "six",
  "five",
  "four",
  "three",
  "two",
  "one",
  "zero",
];

const COUNTRIES = new Set(
  [
    "china",
    "america",
    "usa",
    "uk",
    "britain",
    "england",
    "france",
    "germany",
    "japan",
    "korea",
    "australia",
    "canada",
    "india",
    "russia",
    "brazil",
    "italy",
    "spain",
    "mexico",
    "egypt",
    "thailand",
    "vietnam",
    "indonesia",
    "malaysia",
    "singapore",
    "philippines",
    "newzealand",
    "new zealand",
    "ireland",
    "scotland",
    "wales",
    "sweden",
    "norway",
    "denmark",
    "finland",
    "netherlands",
    "belgium",
    "switzerland",
    "austria",
    "greece",
    "portugal",
    "poland",
    "argentina",
    "chile",
    "colombia",
    "peru",
    "turkey",
    "saudi",
    "uae",
    "israel",
    "southafrica",
    "south africa",
    "nigeria",
    "kenya",
  ].flatMap((item) => [item, item.replace(/\s/g, "")]),
);

const CITIES = new Set(
  [
    "london",
    "paris",
    "newyork",
    "new york",
    "tokyo",
    "beijing",
    "shanghai",
    "sydney",
    "moscow",
    "rome",
    "berlin",
    "madrid",
    "barcelona",
    "amsterdam",
    "vienna",
    "dublin",
    "edinburgh",
    "hongkong",
    "hong kong",
    "singapore",
    "dubai",
    "losangeles",
    "los angeles",
    "chicago",
    "sanfrancisco",
    "san francisco",
    "washington",
    "boston",
    "seoul",
    "osaka",
    "cairo",
    "mumbai",
    "delhi",
    "bangkok",
    "istanbul",
    "athens",
    "lisbon",
    "prague",
    "warsaw",
    "brussels",
    "zurich",
    "munich",
    "milan",
    "venice",
    "florence",
    "naples",
    "york",
    "manchester",
    "liverpool",
  ].flatMap((item) => [item, item.replace(/\s/g, "")]),
);

const SUBJECTS = new Set([
  "math",
  "mathematics",
  "physics",
  "chemistry",
  "biology",
  "history",
  "geography",
  "english",
  "literature",
  "science",
  "arts",
  "music",
  "pe",
  "economics",
  "philosophy",
  "sociology",
  "psychology",
  "political",
  "law",
  "medicine",
  "engineering",
  "computer",
  "astronomy",
]);

const ATTRACTION_KEYWORDS = [
  "tower",
  "palace",
  "temple",
  "museum",
  "square",
  "colosseum",
  "pyramid",
  "eiffel",
  "everest",
  "fuji",
  "alps",
  "liberty",
  "wall",
];

const PLACES = new Set([
  "pacific",
  "atlantic",
  "mediterranean",
  "alps",
  "himalaya",
  "everest",
  "amazon",
  "nile",
  "thames",
  "seine",
  "yangtze",
  "yellow",
  "sahara",
]);

const PERSON_NAMES = new Set([
  "jack",
  "john",
  "mary",
  "jane",
  "tom",
  "mike",
  "david",
  "sarah",
  "emma",
  "anna",
  "peter",
  "paul",
  "lisa",
  "amy",
  "kate",
  "alice",
  "bob",
  "james",
  "william",
  "oliver",
  "sophie",
  "lucy",
  "emily",
  "daniel",
  "chris",
  "alex",
  "sam",
  "ben",
  "george",
  "henry",
  "andrew",
  "angenla",
]);

const INSTITUTIONS = new Set([
  "un",
  "unesco",
  "who",
  "nasa",
  "fbi",
  "cia",
  "eu",
  "nato",
  "unicef",
  "oxfam",
  "harvard",
  "oxford",
  "cambridge",
  "mit",
  "stanford",
  "yale",
  "princeton",
  "columbia",
  "bbc",
  "cnn",
  "reuters",
  "ap",
  "nytimes",
  "google",
  "apple",
  "microsoft",
  "amazon",
]);

const BRANDS = new Set([
  "apple",
  "google",
  "microsoft",
  "amazon",
  "samsung",
  "nike",
  "adidas",
  "coca",
  "cola",
  "cocacola",
  "starbucks",
  "mcdonalds",
  "tesla",
  "ford",
  "toyota",
  "bmw",
  "mercedes",
  "volkswagen",
  "facebook",
  "twitter",
  "instagram",
  "youtube",
  "netflix",
  "spotify",
  "uber",
  "airbnb",
]);

const BLOCKLIST = new Set([
  "i",
  "ok",
  "oh",
  "ah",
  "well",
  "yes",
  "no",
  "so",
  "the",
  "a",
  "an",
  "and",
  "or",
  "but",
  "if",
  "when",
  "why",
  "how",
  "what",
  "who",
  "which",
  "that",
  "this",
  "these",
  "those",
  "it",
  "he",
  "she",
  "we",
  "they",
  "you",
  "are",
  "is",
  "am",
  "was",
  "were",
  "be",
  "been",
  "being",
  "have",
  "has",
  "had",
  "do",
  "does",
  "did",
  "will",
  "would",
  "could",
  "should",
  "can",
  "may",
  "must",
  "might",
  "all",
  "each",
  "every",
  "both",
  "some",
  "any",
  "many",
  "much",
  "more",
  "most",
  "other",
  "another",
  "such",
  "only",
  "own",
  "same",
  "than",
  "too",
  "very",
  "just",
  "also",
  "now",
  "here",
  "there",
  "then",
  "once",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
  "january",
  "february",
  "march",
  "april",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
  "new",
  "old",
  "big",
  "small",
  "good",
  "hello",
  "hi",
  "hey",
  "bye",
  "goodbye",
  "thanks",
  "thank",
  "please",
  "sorry",
  "welcome",
  "lets",
  "let",
  "im",
  "ive",
  "id",
  "ill",
  "youre",
  "were",
  "theyre",
  "thats",
  "its",
  "dont",
  "cant",
  "wont",
  "isnt",
  "arent",
  "wasnt",
  "werent",
  "hasnt",
  "havent",
  "hadnt",
  "doesnt",
  "didnt",
  "wouldnt",
  "couldnt",
  "shouldnt",
  "heres",
  "theres",
  "whos",
  "whats",
]);

export const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export function cleanText(text) {
  return String(text || "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
}

export function toCanonical(clean) {
  return CLEAN_TO_CANONICAL[clean] ?? clean;
}

function parseConcatenated(value) {
  let remain = value;
  let acc = 0;
  let pending = 0;
  while (remain) {
    let matched = false;
    for (const word of NUM_WORDS_ORDERED) {
      if (remain.startsWith(word)) {
        const amount = WORD_TO_NUM[word];
        if (amount >= 100) {
          pending = pending === 0 ? amount : pending * amount;
          acc += pending;
          pending = 0;
        } else {
          pending += amount;
        }
        remain = remain.slice(word.length);
        matched = true;
        break;
      }
    }
    if (!matched) return null;
  }
  return acc + pending;
}

export function parseEnglishNumber(clean) {
  if (/^\d+$/.test(clean)) return Number.parseInt(clean, 10);
  const parts = String(clean || "")
    .split(/[-\s]+/)
    .filter((part) => part && part !== "and");
  if (!parts.length) return null;
  const first = parts[0];
  if (parts.length === 1 && first && WORD_TO_NUM[first] === undefined) {
    return parseConcatenated(first);
  }
  let acc = 0;
  let pending = 0;
  for (const part of parts) {
    const amount = WORD_TO_NUM[part];
    if (amount === undefined) return null;
    if (amount >= 100) {
      pending = pending === 0 ? amount : pending * amount;
      acc += pending;
      pending = 0;
    } else {
      pending += amount;
    }
  }
  return acc + pending;
}

export function isPureDigits(clean) {
  return /^\d+$/.test(clean);
}

export function wordsMatch(targetBlock, userWord) {
  const cleanTarget = cleanText(targetBlock);
  const cleanUser = cleanText(userWord);
  if (cleanTarget === cleanUser) return true;
  if (toCanonical(cleanTarget) === toCanonical(cleanUser)) return true;
  const targetNumber = parseEnglishNumber(cleanTarget);
  const userNumber = isPureDigits(cleanUser) ? Number.parseInt(cleanUser, 10) : parseEnglishNumber(cleanUser);
  return targetNumber !== null && userNumber !== null && !Number.isNaN(userNumber) && targetNumber === userNumber;
}

function originalIndex(original, cleanIndex) {
  let cleanCursor = 0;
  for (let index = 0; index < original.length; index += 1) {
    if (/[a-zA-Z0-9]/.test(original[index])) {
      if (cleanCursor === cleanIndex) return index;
      cleanCursor += 1;
    }
  }
  return Math.max(original.length - 1, 0);
}

export function validateDictation(userInput, targetText) {
  const targetWords = String(targetText || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const userWords = String(userInput || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const words = [];
  let correct = true;
  let userIndex = 0;

  for (let targetIndex = 0; targetIndex < targetWords.length; ) {
    const targetWord = targetWords[targetIndex];
    const userWord = userWords[userIndex];
    const cleanTarget = cleanText(targetWord);

    if (userWord === undefined) {
      words.push({ text: targetWord, status: "hidden", errorIndex: -1 });
      correct = false;
      targetIndex += 1;
      continue;
    }

    const cleanUser = cleanText(userWord);
    if (cleanTarget === cleanUser) {
      words.push({ text: targetWord, status: "correct", errorIndex: -1 });
      targetIndex += 1;
      userIndex += 1;
      continue;
    }

    const nextTarget = targetWords[targetIndex + 1];
    const twoWordBlock = nextTarget ? `${targetWord} ${nextTarget}` : "";
    if (nextTarget && wordsMatch(twoWordBlock, userWord)) {
      words.push({ text: twoWordBlock, status: "correct", errorIndex: -1 });
      targetIndex += 2;
      userIndex += 1;
      continue;
    }

    if (!wordsMatch(targetWord, userWord)) {
      const nextUser = userWords[userIndex + 1];
      const expansionMatch =
        nextUser !== undefined && toCanonical(cleanText(`${userWord} ${nextUser}`)) === toCanonical(cleanTarget);
      if (expansionMatch) {
        words.push({ text: targetWord, status: "correct", errorIndex: -1 });
        targetIndex += 1;
        userIndex += 2;
        continue;
      }
      correct = false;
      let cleanError = -1;
      for (let index = 0; index < cleanTarget.length; index += 1) {
        if (index >= cleanUser.length || cleanTarget[index] !== cleanUser[index]) {
          cleanError = index;
          break;
        }
      }
      if (cleanError === -1 && cleanUser.length > cleanTarget.length) cleanError = cleanTarget.length;
      words.push({
        text: targetWord,
        status: "wrong",
        errorIndex: cleanError !== -1 ? originalIndex(targetWord, cleanError) : 0,
      });
      targetIndex += 1;
      userIndex += 1;
      continue;
    }

    words.push({ text: targetWord, status: "correct", errorIndex: -1 });
    targetIndex += 1;
    userIndex += 1;
  }

  if (userIndex < userWords.length) correct = false;
  return { correct, words };
}

function userWordSpans(text) {
  const source = String(text || "");
  const spans = [];
  const pattern = /\S+/g;
  let match = pattern.exec(source);
  while (match) {
    spans.push({ text: match[0], start: match.index, end: match.index + match[0].length });
    match = pattern.exec(source);
  }
  return spans;
}

export function firstDictationErrorCaret(userInput, targetText) {
  const checked = validateDictation(userInput, targetText);
  if (checked.correct) return null;

  const targetWords = String(targetText || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const spans = userWordSpans(userInput);
  let targetIndex = 0;
  let userIndex = 0;

  while (targetIndex < targetWords.length) {
    const targetWord = targetWords[targetIndex];
    const span = spans[userIndex];
    if (!span) return String(userInput || "").length;

    const cleanTarget = cleanText(targetWord);
    const cleanUser = cleanText(span.text);
    if (cleanTarget === cleanUser) {
      targetIndex += 1;
      userIndex += 1;
      continue;
    }

    const nextTarget = targetWords[targetIndex + 1];
    const twoWordBlock = nextTarget ? `${targetWord} ${nextTarget}` : "";
    if (nextTarget && wordsMatch(twoWordBlock, span.text)) {
      targetIndex += 2;
      userIndex += 1;
      continue;
    }

    if (!wordsMatch(targetWord, span.text)) {
      const nextSpan = spans[userIndex + 1];
      const expansionMatch =
        nextSpan !== undefined && toCanonical(cleanText(`${span.text} ${nextSpan.text}`)) === toCanonical(cleanTarget);
      if (expansionMatch) {
        targetIndex += 1;
        userIndex += 2;
        continue;
      }
      return span.end;
    }

    targetIndex += 1;
    userIndex += 1;
  }

  return spans[userIndex] ? spans[userIndex].end : String(userInput || "").length;
}

function normalizeHint(value) {
  return String(value || "")
    .replace(/[^a-zA-Z]/g, "")
    .toLowerCase();
}

function hintCategory(cleaned) {
  if (BLOCKLIST.has(cleaned)) return null;
  if (BRANDS.has(cleaned)) return "brand";
  if (COUNTRIES.has(cleaned)) return "country";
  if (CITIES.has(cleaned)) return "city";
  if (PLACES.has(cleaned)) return "place";
  if (INSTITUTIONS.has(cleaned)) return "institution";
  if (SUBJECTS.has(cleaned)) return "subject";
  if (PERSON_NAMES.has(cleaned)) return "person";
  if (ATTRACTION_KEYWORDS.some((item) => cleaned === item || (item.length >= 5 && cleaned.includes(item)))) {
    return "attraction";
  }
  return null;
}

export function extractProperNounHints(originText) {
  const words = String(originText || "").split(/\s+/);
  const seen = new Set();
  const hints = [];
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index];
    const cleaned = normalizeHint(word);
    if (cleaned.length < 2) continue;
    const twoWord = index + 1 < words.length ? normalizeHint(`${words[index]} ${words[index + 1]}`) : "";
    let category = null;
    let name = word.replace(/[^\w'-]/g, "");
    if (twoWord && (COUNTRIES.has(twoWord) || CITIES.has(twoWord))) {
      if (seen.has(twoWord)) continue;
      seen.add(twoWord);
      category = COUNTRIES.has(twoWord) ? "country" : "city";
      name = `${words[index]} ${words[index + 1]}`.replace(/[^\w'\s-]/g, "");
      index += 1;
    } else {
      category = hintCategory(cleaned);
      if (category && !seen.has(cleaned)) seen.add(cleaned);
      else category = null;
    }
    if (category) hints.push({ name, category });
  }
  return hints;
}

export function visibleDictationHints(hints, hinted, clicked) {
  return (hints || []).filter((hint) => {
    const key = cleanText(hint.name);
    return !hinted?.has(key) && !clicked?.has(key);
  });
}

export function dictationDates(packs) {
  return [...new Set((packs || []).map((pack) => pack?.date).filter(Boolean))].sort((left, right) =>
    right.localeCompare(left),
  );
}

export function packForDictationDate(packs, dateKey) {
  return (packs || []).find((pack) => pack.date === dateKey) || null;
}

export function resolveDictationDate(requested, dates, today) {
  const list = dates || [];
  if (requested && list.includes(requested)) return requested;
  if (today && list.includes(today)) return today;
  return list[0] || "";
}

export function dictationAudioUrl(dialogueId, index) {
  return `./audio/bec/dictation/${dialogueId}/${index}.mp3`;
}

export function startDictationTimer(session, tab = "", now = Date.now()) {
  if (!session || tab !== "dictation" || session.dictationStarted) return session;
  return {
    ...session,
    startTime: now,
    dictationStarted: true,
  };
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export function isMacPlatform(platform = "", userAgent = "") {
  return /Mac|iPod|iPhone|iPad/.test(platform || userAgent);
}

export function replayShortcutOptions(isMac) {
  return isMac
    ? [
        { value: "command", label: "Command" },
        { value: "option_command", label: "Option+Command" },
      ]
    : [
        { value: "ctrl_shift", label: "Ctrl+Shift" },
        { value: "ctrl_space", label: "Ctrl+Space" },
      ];
}

export function dictationAutoPlayOnRender({ fromNavigation = false, skipAutoPlay = false, correct = false, skipped = false } = {}) {
  if (fromNavigation || skipAutoPlay || correct || skipped) return false;
  return true;
}

export function startDictationLoop(loopCount) {
  const count = Number(loopCount);
  if (!Number.isFinite(count)) return 1;
  return Math.min(5, Math.max(1, Math.round(count)));
}

export function nextDictationLoop(loopRemaining) {
  const remaining = Number(loopRemaining) || 0;
  if (remaining > 1) return { remaining: remaining - 1, again: true };
  return { remaining: 0, again: false };
}

export function completedDictationDates(saved) {
  const dates = Array.isArray(saved) ? saved : saved?.dates;
  return [...new Set((dates || []).filter(Boolean))].sort();
}

export function markDictationCompleted(dates, dateKey) {
  const next = new Set(completedDictationDates(dates));
  if (dateKey) next.add(dateKey);
  return [...next].sort();
}

export function formatCompletedAt(value) {
  if (!value) return "Unknown";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function normalizeDictationAttempts(items) {
  return (Array.isArray(items) ? items : [])
    .filter((item) => item && typeof item === "object")
    .map((item, index) => {
      const dialogueId = item.dialogueId ? String(item.dialogueId).padStart(3, "0") : "";
      const title = item.title || "";
      const completedAt = item.completedAt || "";
      const date = item.date || (completedAt ? completedAt.slice(0, 10) : "");
      const terminal = item.terminal || "Unknown";
      const deviceId = item.deviceId || "";
      return {
        ...item,
        id: item.id || [dialogueId || date, completedAt, item.duration || 0, deviceId || terminal, index].join("|"),
        dialogueId,
        title,
        date,
        duration: Math.max(0, Number(item.duration) || 0),
        completedAt,
        terminal,
        deviceId,
      };
    })
    .sort((left, right) => {
      const byTime = String(right.completedAt || "").localeCompare(String(left.completedAt || ""));
      if (byTime) return byTime;
      return String(right.dialogueId || right.date || "").localeCompare(String(left.dialogueId || left.date || ""));
    });
}

export function filterDictationHistory(items, { date = "", terminal = "" } = {}) {
  return normalizeDictationAttempts(items).filter((item) => {
    if (date && item.date !== date) return false;
    if (terminal && item.terminal !== terminal) return false;
    return true;
  });
}

export function isReplayShortcut(event, shortcut, isMac) {
  if (isMac) {
    if (shortcut === "command") return event.key === "Meta" && event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey;
    if (shortcut === "option_command") return event.metaKey && event.altKey && !event.ctrlKey && !event.shiftKey;
    return false;
  }
  if (shortcut === "ctrl_shift") return event.ctrlKey && event.shiftKey && event.key !== " ";
  if (shortcut === "ctrl_space") return event.ctrlKey && event.key === " ";
  return false;
}
