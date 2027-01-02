import {
  INTERVALS,
  addMissedQuestion,
  applyReviewResult,
  dueQuestionIds,
  migrateReviewState,
  nextDueAt,
  removeQuestion,
  reviewCounts,
  syncReviewIds,
} from "./review.js";
import { dailyCounts, recordDailyResult, todayKey } from "./daily.js";
import { buildDailyPlan, mergeSchedule, parseDailyWords, slugWord } from "./plan.js";
import { buildQuiz } from "./quiz.js";
import { checkRecall, phraseItems } from "./recall.js";
import { buildMeaningQuiz } from "./meaning.js";
import { pictogramSvg } from "./pictogram.js";
import {
  buildFallbackPack,
  calendarDays,
  isSpeakDateAvailable,
  learnedDateSet,
  monthKey,
  packForDate,
  resolveSpeakDate,
  shiftMonth,
  speakPassageHtml,
  speakPassageToolbarHtml,
  speakWordDetail,
  readerWordDetail,
  speakingDates,
  toggleLearnedDate,
  wordBySource,
  wordCount,
} from "./speak.js";
import { findStoryMatches } from "./marks.js";
import { adjustFontScale, normalizeFontScale } from "./font.js";
import { clearStore, readAllStores, readSettings, readStore, writeAllStores, writeSettings, writeStore } from "./store.js";
import { detectTerminal, mergePracticeCache, parsePracticeCache, serializePracticeCache } from "./cache.js";
import {
  cleanText,
  dictationDates,
  extractProperNounHints,
  formatClock,
  isMacPlatform,
  isReplayShortcut,
  firstDictationErrorCaret,
  filterDictationHistory,
  packForDictationDate,
  resolveDictationDate,
  completedDictationDates,
  markDictationCompleted,
  dictationAutoPlayOnRender,
  nextDictationLoop,
  startDictationLoop,
  startDictationTimer,
  validateDictation,
} from "./dictation.js";
import {
  currentDictationAudio,
  renderDialoguePractice,
  renderDialogueSpeak,
  renderDictationHistory,
  renderEnglishDatePicker,
  renderDictationPractice,
  renderDictationResult,
  renderDictationThemeList,
  renderDictationThemes,
} from "./dictation-page.js";
import {
  addWriteReview,
  addWriteUnknownWords,
  advanceWriteReviewLine,
  applyWriteKey,
  applyWriteReviewResult,
  dueWriteReviewIds,
  missingWriteReviewIds,
  beginWritePractice,
  chooseWriteUnscramble,
  createWriteSession,
  createWriteTyping,
  dialoguePracticeTab,
  finishWriteLine,
  groupWriteWordsByDate,
  scoreWriteCloze,
  retreatWriteLine,
  skipWriteReview,
  skipWriteUnscramble,
  startWriteTyping,
  startWriteUnscramble,
  typeWriteUnscrambleLetter,
  writeAutoPlayOnRender,
  writePracticeFocus,
} from "./write.js";
import { renderWritePractice, renderWriteWordsByDate } from "./write-page.js";
import {
  advanceLearnCard,
  applyWordMark,
  daysToFinish,
  ensureTodayLearnProgress,
  moveLearnCard,
  normalizeBecVocabProgress,
  normalizeDailyCount,
  orderedBecWords,
  todayLearnState,
  wordsForSheet,
} from "./bec-vocab.js";
import {
  renderBecLearnPage,
  renderBecWordsPage,
  renderIeltsVocabularyPage,
  renderVocabularyHub,
} from "./bec-vocab-page.js";
import {
  becWordBySource,
  completedDialogueIds,
  isDialoguePracticed,
  markDialoguePracticed,
  isLocalPracticeHost,
  mergeLocalBecPack,
  packForDialogue,
  themeBySlug,
  themeProgress,
  themesFromPacks,
} from "./bec.js";

const LEVELS = ["B2"];
const PRACTICE_LEVEL = "B2";

const state = {
  settings: readSettings(),
  words: [],
  publishedWords: [],
  publishedQuestions: [],
  schedule: { groups: [] },
  speaking: { packs: [] },
  dictation: { packs: [] },
  bec: { words: [], dialogues: [] },
  dictationSession: null,
  writeSession: null,
  lastRouteKey: "",
  dictationCalendarMonth: "",
  dictationCalendarOpen: false,
  dictationCompletedDates: [],
  dictationCompletedIds: [],
  writeCompletedIds: [],
  writeReview: {},
  writeReviewGraduated: [],
  speakLoopWords: false,
  speakLoopDialogue: false,
  speakLoopDialogueId: "",
  dictationHistoryDate: "",
  dictationHistoryCalendarOpen: false,
  dictationHistoryCalendarMonth: "",
  addWordsCalendarOpen: false,
  addWordsCalendarMonth: "",
  cacheSyncMessage: "",
  becLearnStarted: false,
  readerWords: [],
  localWords: [],
  localGroups: [],
  vocabulary: { questions: [] },
  planQueue: [],
  planIndex: 0,
  planTitle: "",
  practicePool: "all",
  phraseIndex: 0,
  recallScope: "all",
  recallQueue: [],
  recallQueueScope: "",
  recallIndex: 0,
  recallChecked: false,
  recallCorrect: false,
  meaningQuestions: [],
  meaningIndex: 0,
  meaningChecked: false,
  meaningSelected: "",
  markedIds: [],
  usedCache: false,
  player: new Audio(),
  dictationPlayer: new Audio(),
  dictationLoopTimer: 0,
  selectedOption: "",
  quizChecked: false,
  quizMode: "practice",
  currentQuestionId: "",
  levelDialogOpen: false,
  speakWordSource: "",
  speakLoop: false,
  speakLoopDate: "",
  speakCalendarMonth: "",
  speakCalendarOpen: false,
  speakLearnedDates: [],
  expanded: {},
  levelNotice: "",
};

const main = document.querySelector("#main");
const offlineBanner = document.querySelector("#offline-banner");
const storageBanner = document.querySelector("#storage-banner");

function applyTheme() {
  document.documentElement.dataset.theme = state.settings.theme === "dark" ? "dark" : "light";
}

function applyFontScale() {
  const scale = normalizeFontScale(state.settings.fontScale);
  state.settings.fontScale = scale;
  document.documentElement.style.setProperty("--font-scale", String(scale / 100));
}

function renderWordPictogram(word) {
  const svg = pictogramSvg(word);
  return svg ? `<div class="word-pictogram-wrap">${svg}</div>` : "";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  document.querySelectorAll(".site-nav a").forEach((link) => {
    const href = link.getAttribute("href");
    const active =
      (parts.length === 0 && (href === "#/" || href === "#/dictation")) ||
      (parts[0] && href === `#/${parts[0]}`);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  return parts;
}

async function loadJson(path) {
  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error("load failed");
    return await response.json();
  } catch {
    state.usedCache = true;
    offlineBanner.hidden = false;
    throw new Error("Vocabulary practice is not available offline yet.");
  }
}

function audioUrl(kind, id, pack = "") {
  const voice = state.settings.voice === "emma" ? "emma" : "andrew";
  if (kind === "word") return `./audio/${voice}/words/${id}.mp3`;
  if (pack === "bec") return `./audio/bec/examples/${voice}/${id}.mp3`;
  return `./audio/${voice}/examples/${id}.mp3`;
}

function speakFallback(text, loop = false) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.onend = () => {
    if (loop && state.speakLoop) speakFallback(text, true);
  };
  window.speechSynthesis.speak(utterance);
}

function stopSpeakPlayback() {
  state.speakLoop = false;
  state.speakLoopDate = "";
  state.speakLoopWords = false;
  state.speakLoopDialogue = false;
  state.speakLoopDialogueId = "";
  state.player.loop = false;
  state.player.onended = null;
  state.player.pause();
  window.speechSynthesis?.cancel();
}

function stopSpeakSequence() {
  stopSpeakPlayback();
}

async function playWordSequence(pack, loop) {
  const words = (pack.words || []).map((source) => becWordBySource(state.bec.words, source)).filter(Boolean);
  if (!words.length) return;
  state.speakLoopWords = Boolean(loop);
  state.speakLoopDialogue = false;
  state.speakLoopDialogueId = pack.id;
  let index = 0;
  const playNext = async () => {
    if (state.speakLoopDialogueId !== pack.id) return;
    if (index >= words.length) {
      if (!state.speakLoopWords) {
        stopSpeakSequence();
        return;
      }
      index = 0;
    }
    const word = words[index];
    index += 1;
    state.player.onended = () => {
      playNext();
    };
    await playClip(audioUrl("word", word.id), word.word, { loop: false, keepSequence: true });
  };
  await playNext();
}

async function playDialogueSequence(pack, loop) {
  if (!pack?.lines?.length) return;
  state.speakLoopDialogue = Boolean(loop);
  state.speakLoopWords = false;
  state.speakLoopDialogueId = pack.id;
  let index = 0;
  const playNext = async () => {
    if (state.speakLoopDialogueId !== pack.id) return;
    if (index >= pack.lines.length) {
      if (!state.speakLoopDialogue) {
        stopSpeakSequence();
        return;
      }
      index = 0;
    }
    const line = pack.lines[index];
    index += 1;
    state.player.onended = () => {
      playNext();
    };
    await playClip(currentDictationAudio(pack, line.index - 1), line.text, { loop: false, keepSequence: true });
  };
  await playNext();
}

async function playClip(url, fallbackText, options = {}) {
  const loop = Boolean(options.loop);
  if (!loop && !options.keepSequence) {
    state.speakLoop = false;
    state.speakLoopDate = "";
    state.speakLoopWords = false;
    state.speakLoopDialogue = false;
    state.speakLoopDialogueId = "";
    state.player.onended = null;
  }
  state.player.pause();
  state.player.loop = loop;
  state.player.src = url;
  try {
    await state.player.play();
  } catch {
    speakFallback(fallbackText, loop);
  }
}

function wordByText(text) {
  return state.words.find((item) => item.word.toLowerCase() === String(text).toLowerCase());
}

function questionsForLevel(level) {
  const questions = state.vocabulary.questions.filter((item) => item.level === level);
  if (state.practicePool !== "phrases") return questions;
  const phraseIds = new Set(phraseItems(state.words).map((item) => item.id));
  return questions.filter((item) => phraseIds.has(item.wordId));
}

function wordById(id) {
  return state.words.find((item) => item.id === id) || null;
}

async function readMarkedIds() {
  const saved = await readStore("marks", { ids: [] });
  state.markedIds = Array.isArray(saved?.ids) ? saved.ids : [];
  return state.markedIds;
}

async function writeMarkedIds(ids) {
  state.markedIds = [...new Set(ids)];
  return writeStore("marks", { ids: state.markedIds });
}

function questionForSource(source) {
  const word = state.words.find((item) => item.source.toLowerCase() === String(source).toLowerCase());
  if (!word) return null;
  return state.vocabulary.questions.find((item) => item.wordId === word.id) || null;
}

function currentGroups() {
  return mergeSchedule(state.schedule.groups || [], state.localGroups);
}

function wordFromEntry(entry) {
  return {
    id: slugWord(entry.word),
    word: entry.word,
    source: entry.source,
    level: "B2",
    partOfSpeech: entry.partOfSpeech,
    definition: entry.definition,
    example: entry.example,
    exampleMeaning: `In this sentence, ${entry.word} means: ${entry.definition}.`,
    local: true,
  };
}

async function hydrateLexicon() {
  const saved = (await readStore("lexicon", null)) || { words: [], groups: [] };
  state.localWords = Array.isArray(saved.words) ? saved.words : [];
  state.localGroups = Array.isArray(saved.groups) ? saved.groups : [];
  state.words = [...state.publishedWords, ...state.localWords];
  const localQuestions = state.localWords.length ? buildQuiz(state.words).filter((item) => state.localWords.some((word) => word.id === item.wordId)) : [];
  state.vocabulary = { questions: [...state.publishedQuestions, ...localQuestions] };
}

async function readPlanProgress() {
  return (await readStore("plan", {})) || {};
}

function slotDoneCount(progress, dateKey, questionIds) {
  const done = new Set(progress?.[dateKey]?.done || []);
  return questionIds.filter((id) => done.has(id)).length;
}

function levelCounts() {
  return Object.fromEntries(LEVELS.map((level) => [level, questionsForLevel(level).length]));
}

async function getVocabState() {
  const stored = await readStore("vocabulary", null);
  const vocab = migrateReviewState(
    stored || {
      level: PRACTICE_LEVEL,
      index: 0,
      streakCorrect: 0,
      streakWrong: 0,
      review: [],
      reviewSchedule: {},
      seen: [],
      reviewIndex: 0,
    },
  );
  vocab.level = PRACTICE_LEVEL;
  const known = new Set((state.vocabulary.questions || []).map((item) => item.id));
  if (known.size) {
    vocab.reviewSchedule = Object.fromEntries(
      Object.entries(vocab.reviewSchedule || {}).filter(([id]) => known.has(id)),
    );
  }
  return syncReviewIds(vocab);
}

async function readDailyStore() {
  return (await readStore("daily", {})) || {};
}

function renderDailyStats(counts) {
  return `
    <p class="daily-stats" id="daily-stats">
      Today: ${counts.correct} correct · ${counts.wrong} wrong · ${counts.skipped} skipped
    </p>
  `;
}

function formatWait(dueAt) {
  const minutes = Math.max(1, Math.ceil((dueAt - Date.now()) / 60000));
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.ceil(minutes / 60);
  if (hours < 48) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.ceil(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}

function setNotice() {
  if (localStorage.getItem("english-practice-notice") === "dismissed") return "";
  return `
    <div class="notice">
      <p>Progress is saved on this browser only. Clearing site data removes it.</p>
      <button type="button" class="secondary" data-action="dismiss-notice">Dismiss</button>
    </div>
  `;
}

function renderError(message) {
  main.innerHTML = `
    <div class="error-box">
      <h1 class="page-title">Practice could not load</h1>
      <p>${escapeHtml(message)}</p>
      <button type="button" data-action="retry">Retry</button>
    </div>
  `;
}

function renderLevelDialog() {
  if (!state.levelDialogOpen) return "";
  const counts = levelCounts();
  const current = PRACTICE_LEVEL;
  return `
    <div class="dialog-backdrop">
      <div class="dialog card" role="dialog" aria-labelledby="level-dialog-title">
        <div class="toolbar">
          <h2 id="level-dialog-title">Select a level</h2>
        </div>
        <div class="level-list">
          ${LEVELS.map(
            (level) => `
              <button type="button" class="level-choice ${level === current ? "selected" : ""}" data-action="choose-level" data-level="${level}">
                <span>
                  <strong>Level ${level}</strong>
                  <span class="muted">${counts[level]} question${counts[level] === 1 ? "" : "s"}</span>
                </span>
                <span>${level === current ? "Current" : ""}</span>
              </button>
            `,
          ).join("")}
        </div>
        <p class="muted">All published questions are Level B2.</p>
        <div class="actions dialog-actions">
          <button type="button" class="secondary" data-action="close-level">Close</button>
        </div>
      </div>
    </div>
  `;
}

function currentBecOrderedWords() {
  return orderedBecWords(state.bec.dialogues, state.bec.words);
}

function currentBecDailyCount() {
  return normalizeDailyCount(state.settings.becDailyWords, currentBecOrderedWords().length);
}

async function readBecVocabProgress() {
  return normalizeBecVocabProgress(await readStore("bec-vocab", {}));
}

async function writeBecVocabProgress(progress) {
  await writeStore("bec-vocab", normalizeBecVocabProgress(progress));
}

function becThemeForWord(word) {
  const source = String(word?.source || word?.word || "").toLowerCase();
  const dialogue = (state.bec.dialogues || []).find((item) =>
    item.id !== "000" &&
    item.theme !== "Local test" &&
    (item.words || []).some((entry) => String(entry).toLowerCase() === source),
  );
  return dialogue?.theme || "";
}

async function renderVocabularyHome() {
  const ordered = currentBecOrderedWords();
  main.innerHTML = renderVocabularyHub({
    becCount: ordered.length,
    ieltsCount: state.publishedWords.length,
  });
}

function isMobileLearnViewport() {
  return window.matchMedia("(max-width: 720px)").matches;
}

async function renderBecLearn() {
  const ordered = currentBecOrderedWords();
  const dailyCount = currentBecDailyCount();
  const dateKey = todayKey();
  let progress = ensureTodayLearnProgress(ordered, await readBecVocabProgress(), dailyCount, dateKey);
  await writeBecVocabProgress(progress);
  const learn = todayLearnState(ordered, progress, dailyCount, dateKey);
  const remainingTotal = ordered.filter((item) => !learn.progress.learnedIds.includes(item.id)).length;
  const mobile = isMobileLearnViewport();
  const started = mobile && state.becLearnStarted && !learn.complete && Boolean(learn.word);
  document.body.classList.toggle("bec-learn-focus", started);
  main.innerHTML = renderBecLearnPage({
    word: learn.word,
    theme: becThemeForWord(learn.word),
    index: learn.index,
    total: learn.total,
    doneToday: learn.doneToday,
    dailyCount: learn.dailyCount,
    remainingTotal,
    daysLeft: daysToFinish(remainingTotal, dailyCount),
    mark: learn.word ? learn.progress.marks[learn.word.id] || "" : "",
    complete: learn.complete,
    speakerIcon: speakerIcon(),
    mobile,
    started,
  });
}

async function renderBecWords(sheet = "total") {
  const ordered = currentBecOrderedWords();
  const progress = await readBecVocabProgress();
  const safeSheet = sheet === "hard" || sheet === "simple" ? sheet : "total";
  main.innerHTML = renderBecWordsPage({
    sheet: safeSheet,
    words: wordsForSheet(ordered, progress.marks, safeSheet),
    marks: progress.marks,
    speakerIcon: speakerIcon(),
  });
}

function renderIeltsVocabulary() {
  main.innerHTML = renderIeltsVocabularyPage();
}

function currentQuestion(vocab) {
  if (state.quizMode === "plan") {
    const id = state.planQueue[state.planIndex];
    return questionById(id);
  }
  if (state.quizMode === "review") {
    const dueIds = dueQuestionIds(vocab.reviewSchedule);
    const reviewQuestions = dueIds.map((id) => questionById(id)).filter(Boolean);
    if (!reviewQuestions.length) return null;
    return reviewQuestions[(vocab.reviewIndex || 0) % reviewQuestions.length];
  }
  const pool = questionsForLevel(vocab.level);
  if (!pool.length) return null;
  const unseen = pool.filter((item) => !(vocab.seen || []).includes(item.id));
  const source = unseen.length ? unseen : pool;
  const index = state.practicePool === "phrases" ? state.phraseIndex || 0 : vocab.index || 0;
  return source[index % source.length];
}

function speakerIcon() {
  return `
    <svg class="speaker-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path class="speaker-body" d="M3.5 9.2h3.4L12 5.4v13.2L6.9 14.8H3.5z"></path>
      <path d="M15.4 9.1a4.1 4.1 0 0 1 0 5.8"></path>
      <path d="M18.1 6.6a7.4 7.4 0 0 1 0 10.8"></path>
    </svg>
  `;
}

function chevronIcon(expanded) {
  return `
    <svg class="chevron-icon ${expanded ? "open" : ""}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 9.5 12 15.5 18 9.5"></path>
    </svg>
  `;
}

function blankStem(stem) {
  return escapeHtml(stem).replace("______", '<span class="stem-blank" aria-hidden="true"></span>');
}

function filledStem(question) {
  const answer = `<strong class="filled-answer">${escapeHtml(question.answer)}</strong>`;
  return escapeHtml(question.stem).replace("______", answer);
}

function renderOption(question, option) {
  const selected = state.selectedOption === option;
  const checked = state.quizChecked;
  const correct = option === question.answer;
  const chosenWrong = checked && selected && !correct;
  const showCorrect = checked && correct;
  const expanded = Boolean(state.expanded[option]);
  const mark = showCorrect ? "✓" : chosenWrong ? "✕" : "";
  return `
    <div class="choice ${selected ? "selected" : ""} ${showCorrect ? "correct" : ""} ${chosenWrong ? "incorrect" : ""}">
      <div class="choice-row">
        <button type="button" class="choice-main" data-action="choose-option" data-option="${escapeHtml(option)}" ${checked ? "disabled" : ""}>
          <span class="choice-mark ${showCorrect ? "ok" : ""} ${chosenWrong ? "bad" : ""} ${selected && !checked ? "picked" : ""}">${mark}</span>
          <span class="choice-word">${escapeHtml(option)}</span>
        </button>
        ${
          selected || checked
            ? `<button type="button" class="icon-btn" data-action="play-option" data-option="${escapeHtml(option)}" aria-label="Play ${escapeHtml(option)}">${speakerIcon()}</button>`
            : ""
        }
        ${
          checked
            ? `<button type="button" class="icon-btn" data-action="toggle-definition" data-option="${escapeHtml(option)}" aria-expanded="${expanded}" aria-label="${expanded ? "Hide meaning" : "Show meaning"}">${chevronIcon(expanded)}</button>`
            : ""
        }
      </div>
      ${checked && expanded ? `<p class="definition">${escapeHtml(question.definitions[option] || "")}</p>` : ""}
    </div>
  `;
}

async function renderPractice(mode = "practice") {
  state.quizMode = mode;
  if (mode === "plan" && !state.planQueue.length) {
    const plan = buildDailyPlan(currentGroups(), todayKey());
    state.planQueue = plan.slots.flatMap((slot) => slotQuestions(slot).map((question) => question.id));
    state.planIndex = 0;
    state.planTitle = "Today's review";
  }
  const vocab = await getVocabState();
  if (mode === "practice") {
    vocab.level = PRACTICE_LEVEL;
    await writeStore("vocabulary", vocab);
  }
  const question = currentQuestion(vocab);
  const daily = dailyCounts(await readDailyStore());
  if (!question) {
    main.innerHTML = `
      <div class="empty">
        <h1 class="page-title">${mode === "review" || mode === "plan" ? "Review" : `Level ${escapeHtml(vocab.level)}`}</h1>
        <p>${mode === "plan" ? "This review group is finished." : mode === "review" ? "No questions are due for review yet." : "No questions are published for this level yet."}</p>
        <p><a href="#/review">${mode === "review" || mode === "plan" ? "Back to review" : "Back to review"}</a></p>
      </div>
    `;
    return;
  }

  state.selectedOption = "";
  state.quizChecked = false;
  state.expanded = {};
  state.currentQuestionId = question.id;
  const filled = question.stem;
  main.innerHTML = `
    <section class="vocab-card quiz-card">
      <div class="vocab-top">
        <a class="back-link" href="${mode === "plan" || mode === "review" ? "#/review" : state.practicePool === "phrases" ? "#/review/phrases" : "#/review"}" aria-label="Back">Back</a>
        <strong>${mode === "plan" ? escapeHtml(state.planTitle) : state.practicePool === "phrases" ? "Phrases" : `Level ${escapeHtml(mode === "review" ? question.level : vocab.level)}`}</strong>
      </div>
      ${state.levelNotice ? `<p class="notice">${escapeHtml(state.levelNotice)}</p>` : ""}
      ${renderDailyStats(daily)}
      ${mode === "plan" ? `<p class="muted plan-progress">${state.planIndex + 1} / ${state.planQueue.length}</p>` : ""}
      <div class="stem-row">
        <p class="stem" id="quiz-stem">${blankStem(filled)}</p>
      </div>
      <div class="choice-grid" id="choice-grid">
        ${question.options.map((option) => renderOption(question, option)).join("")}
      </div>
      <div class="actions quiz-actions" id="quiz-actions">
        ${state.settings.autoCheck ? "" : `<button type="button" data-action="check-quiz" disabled>Check</button>`}
        <button type="button" class="secondary not-sure" data-action="not-sure">I'm not sure</button>
      </div>
      <div id="quiz-feedback" hidden></div>
    </section>
  `;
  state.levelNotice = "";
}

function slotQuestions(slot) {
  return slot.words.map((source) => questionForSource(source)).filter(Boolean);
}

async function renderReviewHome() {
  const vocab = await getVocabState();
  await writeStore("vocabulary", vocab);
  const counts = reviewCounts(vocab.reviewSchedule);
  const upcoming = nextDueAt(vocab.reviewSchedule);
  const dateKey = todayKey();
  const plan = buildDailyPlan(currentGroups(), dateKey);
  const progress = await readPlanProgress();
  const plannedIds = plan.slots.flatMap((slot) => slotQuestions(slot).map((question) => question.id));
  const plannedDone = slotDoneCount(progress, dateKey, plannedIds);
  main.innerHTML = `
    <h1 class="page-title">Today's review</h1>
    <p class="lede">${escapeHtml(dateKey)} · ${plannedDone} of ${plannedIds.length} planned questions done · ${state.words.length} words in the list.</p>
    <section class="card vocab-start">
      <p>New words first, then yesterday, 3 days ago, 7 days ago, 14 days ago, and one older group.</p>
      ${
        plannedIds.length
          ? `<div class="actions">
              <button type="button" data-action="start-plan" data-slot="all">Start today's review</button>
              <button type="button" class="secondary" data-action="start-recall" data-scope="plan">Recall today's words</button>
            </div>`
          : ""
      }
      <div class="plan-list">
        ${plan.slots
          .map((slot) => {
            const questions = slotQuestions(slot);
            const done = slotDoneCount(
              progress,
              dateKey,
              questions.map((question) => question.id),
            );
            const title = slot.missing
              ? "No new words added for today yet."
              : `${slot.date}${slot.shifted ? ` · nearest group for ${slot.target}` : ""} · ${done}/${questions.length}`;
            return `
              <article class="plan-slot">
                <div>
                  <h2>${escapeHtml(slot.label)}</h2>
                  <p class="muted">${escapeHtml(title)}</p>
                  <p class="plan-words">${slot.words.map((word) => escapeHtml(word)).join(" · ") || "Add today's 10 words to start this group."}</p>
                </div>
                ${
                  questions.length
                    ? `<button type="button" class="secondary" data-action="start-plan" data-slot="${escapeHtml(slot.id)}">${done === questions.length ? "Practice again" : "Start"}</button>`
                    : slot.id === "new"
                      ? '<a href="#/review/add">Add today\'s words</a>'
                      : ""
                }
              </article>
            `;
          })
          .join("")}
      </div>
      <p><a href="#/review/add">Add the next 10 words</a></p>
    </section>
    <section class="card vocab-start">
      <h2>Vocabulary practice</h2>
      <button type="button" data-action="continue-practice">Continue</button>
      <p><a href="#/review/meaning">Choose the meaning of a word</a></p>
      <p><a href="#/review/recall-all">Recall the word from its English meaning</a></p>
      <p><a href="#/review/phrases">Practice phrases</a></p>
    </section>
    <section class="card vocab-start">
      <h2>Missed questions</h2>
      <p>${counts.total ? `${counts.due} due now · ${counts.total} in the review list.` : "No questions are saved for review yet."}</p>
      <ul class="review-buckets">
        ${INTERVALS.map(
          (interval) => `
            <li>
              <span>${interval.label}</span>
              <strong>${counts.buckets[interval.id]}</strong>
            </li>
          `,
        ).join("")}
      </ul>
      ${
        counts.due
          ? '<button type="button" data-action="start-review">Continue missed questions</button>'
          : counts.total
            ? `<p class="muted">Next missed review in ${formatWait(upcoming)}.</p>`
            : '<p class="muted">Wrong or unsure answers will appear here.</p>'
      }
    </section>
  `;
}

function defaultAddDate() {
  const today = todayKey();
  const groups = currentGroups();
  return groups.some((group) => group.date === today) ? addDaysSafe(today) : today;
}

function addDaysSafe(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
}

function currentAddWordsDraft() {
  const form = document.querySelector("#add-words-form");
  if (!form) return {};
  return {
    date: form.querySelector('[name="date"]')?.value || "",
    words: form.querySelector('[name="words"]')?.value || "",
  };
}

async function renderAddWords(message = "", draft = {}) {
  const dateKey = draft.date || defaultAddDate();
  main.innerHTML = `
    <p class="kicker"><a href="#/review">Review</a></p>
    <h1 class="page-title">Add 10 words</h1>
    <p class="lede">Paste one word per line: word | English meaning | example sentence. The example must contain the word. Saved words stay on this browser and join the daily plan.</p>
    <form class="card settings-form" id="add-words-form">
      <div class="history-date-field">
        <span>Study date</span>
        ${renderEnglishDatePicker({
          name: "date",
          dateKey,
          month: state.addWordsCalendarMonth || dateKey.slice(0, 7),
          open: state.addWordsCalendarOpen,
          today: todayKey(),
          emptyLabel: "Choose date",
          toggleAction: "toggle-add-date-calendar",
          closeAction: "close-add-date-calendar",
          monthAction: "add-date-month",
          dateAction: "add-date",
          dialogId: "add-date-calendar-dialog",
          titleId: "add-date-calendar-title",
        })}
      </div>
      <label>Ten words
        <textarea name="words" rows="12" placeholder="ransom | money paid to free someone who is being held | The company refused to pay the ransom." required>${escapeHtml(draft.words || "")}</textarea>
      </label>
      ${message ? `<p class="notice">${escapeHtml(message)}</p>` : ""}
      <div class="actions">
        <button type="submit">Save today's words</button>
        <a href="#/review">Back to review</a>
      </div>
    </form>
  `;
}

async function renderSettings() {
  main.innerHTML = `
    <h1 class="page-title">Settings</h1>
    <form class="settings-form card" id="settings-form">
      <label>Theme
        <select name="theme">
          <option value="light" ${state.settings.theme !== "dark" ? "selected" : ""}>Light</option>
          <option value="dark" ${state.settings.theme === "dark" ? "selected" : ""}>Dark</option>
        </select>
      </label>
      <div class="font-size-control">
        <span>Font size</span>
        <div class="font-size-actions">
          <button type="button" class="secondary" data-action="font-smaller" ${normalizeFontScale(state.settings.fontScale) <= 70 ? "disabled" : ""}>A-</button>
          <strong>${normalizeFontScale(state.settings.fontScale)}%</strong>
          <button type="button" class="secondary" data-action="font-larger" ${normalizeFontScale(state.settings.fontScale) >= 200 ? "disabled" : ""}>A+</button>
        </div>
        <p class="muted">Default is 12 pt at 100%. Each step changes the page by 10%.</p>
      </div>
      <div class="settings-list">
        <div class="settings-row">
          <span>Voice</span>
          <select data-setting="voice">
            <option value="andrew" ${state.settings.voice === "andrew" ? "selected" : ""}>Andrew, male neural voice</option>
            <option value="emma" ${state.settings.voice === "emma" ? "selected" : ""}>Emma, female neural voice</option>
          </select>
        </div>
        <div class="settings-row">
          <span>Auto-play pronunciation</span>
          <label class="switch">
            <input type="checkbox" data-setting="autoPlay" ${state.settings.autoPlay ? "checked" : ""} />
            <span>${state.settings.autoPlay ? "On" : "Off"}</span>
          </label>
        </div>
        <div class="settings-row">
          <span>Auto-check answers</span>
          <label class="switch">
            <input type="checkbox" data-setting="autoCheck" ${state.settings.autoCheck ? "checked" : ""} />
            <span>${state.settings.autoCheck ? "On" : "Off"}</span>
          </label>
        </div>
        <div class="settings-row">
          <span>BEC words per day</span>
          <input type="number" name="becDailyWords" min="1" max="${Math.max(currentBecOrderedWords().length, 1)}" value="${currentBecDailyCount()}" />
        </div>
      </div>
      <p class="muted">${currentBecOrderedWords().length} BEC words · about ${daysToFinish(currentBecOrderedWords().length, currentBecDailyCount())} days at this pace.</p>
      <p class="muted">Meanings are shown in English.</p>
      <div class="actions">
        <button type="submit">Save settings</button>
        <button type="button" class="secondary" data-action="clear-progress">Clear local progress</button>
        <button type="button" class="secondary" data-action="clear-cache">Clear cached practice</button>
      </div>
    </form>
    <section class="card settings-form cache-sync">
      <h2>Cache sync</h2>
      <p class="muted">Export this browser's cache as a txt file, then import it on another phone or computer. Import merges both copies.</p>
      <div class="actions">
        <button type="button" class="secondary" data-action="export-cache">Export cache</button>
        <button type="button" class="secondary" data-action="import-cache">Import cache</button>
        <input id="cache-import-file" type="file" accept=".txt,text/plain" hidden />
      </div>
      ${state.cacheSyncMessage ? `<p class="muted" id="cache-sync-status">${escapeHtml(state.cacheSyncMessage)}</p>` : ""}
    </section>
  `;
}

function recallBackHref() {
  if (state.recallScope === "plan") return "#/review";
  if (state.recallScope === "phrases") return "#/review/phrases";
  if (state.recallScope === "marked") return "#/story";
  return "#/review";
}

function buildRecallQueue(scope) {
  if (scope === "phrases") return phraseItems(state.words).map((item) => item.id);
  if (scope === "marked") return state.markedIds.filter((id) => wordById(id));
  if (scope === "plan") {
    const plan = buildDailyPlan(currentGroups(), todayKey());
    return plan.slots.flatMap((slot) => slot.words.map((source) => state.words.find((item) => item.source === source)?.id).filter(Boolean));
  }
  return state.words.map((item) => item.id);
}

async function renderPhraseHome() {
  const phrases = phraseItems(state.words);
  main.innerHTML = `
    <p class="kicker"><a href="#/review">Review</a></p>
    <h1 class="page-title">Phrases</h1>
    <section class="card vocab-start">
      <p>${phrases.length} phrases and phrasal verbs from the current list.</p>
      <div class="actions">
        <button type="button" data-action="start-phrase-practice">Choose the phrase</button>
        <button type="button" class="secondary" data-action="start-recall" data-scope="phrases">Recall the phrase</button>
      </div>
      <p class="plan-words">${phrases.map((item) => escapeHtml(item.word)).join(" · ")}</p>
    </section>
  `;
}

async function ensureMeaningQuiz() {
  if (state.meaningQuestions.length) return;
  const saved = (await readStore("meaning", null)) || {};
  state.meaningQuestions = buildMeaningQuiz(state.words);
  state.meaningIndex = Number(saved.index) || 0;
}

function currentMeaningQuestion() {
  const questions = state.meaningQuestions;
  if (!questions.length) return null;
  return questions[state.meaningIndex % questions.length];
}

function renderMeaningOption(question, option) {
  const selected = state.meaningSelected === option;
  const checked = state.meaningChecked;
  const correct = option === question.answer;
  const chosenWrong = checked && selected && !correct;
  const showCorrect = checked && correct;
  const mark = showCorrect ? "✓" : chosenWrong ? "✕" : "";
  return `
    <div class="choice ${selected ? "selected" : ""} ${showCorrect ? "correct" : ""} ${chosenWrong ? "incorrect" : ""}">
      <button type="button" class="choice-main meaning-option" data-action="choose-meaning" data-option="${escapeHtml(option)}" ${checked ? "disabled" : ""}>
        <span class="choice-mark ${showCorrect ? "ok" : ""} ${chosenWrong ? "bad" : ""} ${selected && !checked ? "picked" : ""}">${mark}</span>
        <span class="choice-word">${escapeHtml(option)}</span>
      </button>
    </div>
  `;
}

async function renderMeaning() {
  await ensureMeaningQuiz();
  const question = currentMeaningQuestion();
  const daily = dailyCounts(await readDailyStore());
  if (!question) {
    main.innerHTML = `
      <div class="empty">
        <h1 class="page-title">Meanings</h1>
        <p>No words are ready yet.</p>
        <p><a href="#/review">Back to review</a></p>
      </div>
    `;
    return;
  }
  state.meaningChecked = false;
  state.meaningSelected = "";
  const word = wordById(question.wordId);
  main.innerHTML = `
    <section class="vocab-card quiz-card">
      <div class="vocab-top">
        <a class="back-link" href="#/review" aria-label="Back">Back</a>
        <strong>Meaning</strong>
      </div>
      ${renderDailyStats(daily)}
      <p class="muted plan-progress">${(state.meaningIndex % state.meaningQuestions.length) + 1} / ${state.meaningQuestions.length}</p>
      <div class="stem-row meaning-stem">
        ${renderWordPictogram(question.word)}
        <p class="recall-prompt" id="meaning-word">${escapeHtml(question.word)}</p>
        <button type="button" class="icon-btn" data-action="play-meaning" aria-label="Play ${escapeHtml(question.word)}">${speakerIcon()}</button>
      </div>
      <div class="choice-grid" id="meaning-options">
        ${question.options.map((option) => renderMeaningOption(question, option)).join("")}
      </div>
      <div class="actions quiz-actions" id="quiz-actions">
        ${state.settings.autoCheck ? "" : `<button type="button" data-action="check-meaning" disabled>Check</button>`}
        <button type="button" class="secondary not-sure" data-action="meaning-unsure">I'm not sure</button>
      </div>
      <div id="quiz-feedback" hidden></div>
    </section>
  `;
  if (word && state.settings.autoPlay) playClip(audioUrl("word", word.id), word.word);
}

async function checkMeaning(notSure) {
  const question = currentMeaningQuestion();
  if (!question || state.meaningChecked) return;
  if (!notSure && !state.meaningSelected) return;
  state.meaningChecked = true;
  const correct = !notSure && state.meaningSelected === question.answer;
  if (notSure) state.meaningSelected = question.answer;
  const options = document.querySelector("#meaning-options");
  if (options) options.innerHTML = question.options.map((option) => renderMeaningOption(question, option)).join("");
  const dailyStore = recordDailyResult(
    await readDailyStore(),
    question.id,
    notSure ? "skipped" : correct ? "correct" : "wrong",
  );
  await writeStore("daily", dailyStore);
  const dailyStats = document.querySelector("#daily-stats");
  if (dailyStats) dailyStats.outerHTML = renderDailyStats(dailyCounts(dailyStore));
  if (!correct) {
    const vocab = await getVocabState();
    vocab.reviewSchedule = addMissedQuestion(vocab.reviewSchedule, question.reviewId);
    await writeStore("vocabulary", syncReviewIds(vocab));
  }
  const feedback = document.querySelector("#quiz-feedback");
  feedback.hidden = false;
  feedback.innerHTML = `
    <p class="${correct ? "recall-ok" : "recall-bad"}">${correct ? "Correct." : "That meaning is not right."}</p>
    ${question.example ? `<p>${escapeHtml(question.example)}</p>` : ""}
    <div class="actions quiz-result-actions">
      <button type="button" data-action="next-meaning">Next</button>
    </div>
  `;
  document.querySelector("#quiz-actions").innerHTML = "";
}

function speakingDateList() {
  return speakingDates(state.speaking.packs, currentGroups());
}

function speakingPackForDate(dateKey) {
  const authored = packForDate(state.speaking.packs, dateKey);
  if (authored) return authored;
  const group = currentGroups().find((item) => item.date === dateKey);
  if (!group) return null;
  const words = group.words
    .map((source) => state.words.find((item) => item.source.toLowerCase() === source.toLowerCase()))
    .filter(Boolean);
  return words.length ? buildFallbackPack(dateKey, words) : null;
}

function selectedSpeakDate(requested) {
  return resolveSpeakDate(requested, speakingDateList(), todayKey());
}

function speakMonthLabel(month) {
  const [year, mon] = String(month || "").split("-").map(Number);
  if (!year || !mon) return "";
  return new Date(Date.UTC(year, mon - 1, 1)).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function readSpeakLearnedDates() {
  state.speakLearnedDates = learnedDateSet(await readStore("speak-learned", { dates: [] }));
  return state.speakLearnedDates;
}

function renderSpeakCalendar(dates, dateKey) {
  const months = [...new Set((dates || []).map(monthKey))].sort();
  const month = state.speakCalendarMonth || monthKey(dateKey) || months.at(-1) || "";
  const learned = new Set(state.speakLearnedDates);
  const today = todayKey();
  const toggle = `
    <button type="button" class="secondary speak-calendar-toggle" data-action="toggle-speak-calendar" aria-expanded="${state.speakCalendarOpen}" aria-haspopup="dialog">
      ${escapeHtml(dateKey || "Date")}
    </button>
    <a class="button secondary" href="#/dictation/${escapeHtml(dateKey || "")}">Dictation</a>
  `;
  if (!state.speakCalendarOpen) {
    return `<div class="speak-calendar-bar dictation-toolbar">${toggle}</div>`;
  }
  return `
    <div class="speak-calendar-bar dictation-toolbar">${toggle}</div>
    <div class="dialog-backdrop" id="speak-calendar-dialog">
      <div class="dialog card speak-calendar-dialog" role="dialog" aria-modal="true" aria-labelledby="speak-calendar-title">
        <section class="speak-calendar" aria-label="Speaking dates">
          <div class="speak-calendar-nav">
            <button type="button" class="secondary" data-action="speak-month" data-delta="-1" ${month <= months[0] ? "disabled" : ""}>Previous</button>
            <strong id="speak-calendar-title">${escapeHtml(speakMonthLabel(month))}</strong>
            <button type="button" class="secondary" data-action="speak-month" data-delta="1" ${month >= months.at(-1) ? "disabled" : ""}>Next</button>
          </div>
          <div class="speak-calendar-weekdays" aria-hidden="true">
            ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => `<span>${day}</span>`).join("")}
          </div>
          <div class="speak-calendar-grid">
            ${calendarDays(month)
              .map((cell) => {
                if (!cell.date) return `<span class="speak-day empty"></span>`;
                const available = isSpeakDateAvailable(cell.date, dates);
                const classes = [
                  "speak-day",
                  available ? "" : "unavailable",
                  cell.date === dateKey ? "selected" : "",
                  learned.has(cell.date) ? "learned" : "",
                  cell.date === today ? "today" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                if (!available) {
                  return `<button type="button" class="${classes}" disabled aria-label="${escapeHtml(cell.date)} unavailable">${cell.day}</button>`;
                }
                return `<button type="button" class="${classes}" data-action="speak-date" data-date="${escapeHtml(cell.date)}" aria-pressed="${cell.date === dateKey}" aria-label="${escapeHtml(cell.date)}${learned.has(cell.date) ? ", learned" : ""}">${cell.day}</button>`;
              })
              .join("")}
          </div>
        </section>
        <div class="actions dialog-actions">
          <button type="button" class="secondary" data-action="close-speak-calendar">Close</button>
        </div>
      </div>
    </div>
  `;
}

function renderSpeakLearnedAction(dateKey) {
  const learned = state.speakLearnedDates.includes(dateKey);
  return `
    <div class="actions quiz-actions speak-learned-actions">
      <button type="button" class="${learned ? "" : "secondary"}" data-action="toggle-speak-learned" aria-pressed="${learned}">
        ${learned ? "Learned" : "Mark as learned"}
      </button>
    </div>
  `;
}

function renderSpeakWordList(pack) {
  return `
    <p class="lede speak-words">
      ${escapeHtml(pack.date)}
      ${pack.words
        .map((source) => {
          const word = wordBySource(state.words, source);
          const play = word
            ? `<button type="button" class="icon-btn speak-word-play" data-action="play-word" data-id="${escapeHtml(word.id)}" aria-label="Play ${escapeHtml(word.word)}">${speakerIcon()}</button>`
            : "";
          return ` · <span class="speak-word-item"><button type="button" class="speak-word" data-action="speak-word" data-source="${escapeHtml(source)}">${escapeHtml(source)}</button>${play}</span>`;
        })
        .join("")}
    </p>
  `;
}

function readerWordBySource(source) {
  const key = String(source || "").toLowerCase();
  return (
    state.readerWords.find((item) => String(item.source || "").toLowerCase() === key) ||
    state.readerWords.find((item) => String(item.word || "").toLowerCase() === key) ||
    null
  );
}

function speakWordDialogHtml(word) {
  if (!word) return "";
  const becWord = becWordBySource(state.bec?.words, word.source || word.word);
  const picture = becWord && becWord.id === word.id ? "" : pictogramSvg(word.source || word.word);
  return `
    <div class="dialog-backdrop" id="speak-word-dialog">
      <div class="dialog card" role="dialog" aria-modal="true" aria-labelledby="speak-word-title">
        <div class="toolbar">
          <h2 id="speak-word-title">${escapeHtml(word.source || word.word)}</h2>
          <button type="button" class="icon-btn" data-action="play-word" data-id="${escapeHtml(word.id)}" aria-label="Play ${escapeHtml(word.word)}">${speakerIcon()}</button>
        </div>
        ${
          word.definitionDetail
            ? readerWordDetail(
                picture,
                escapeHtml(word.definitionDetail),
                (word.synonyms || []).map((item) => escapeHtml(item)),
                (word.antonyms || []).map((item) => escapeHtml(item)),
                escapeHtml(word.example),
                `<button type="button" class="icon-btn" data-action="play-example" data-id="${escapeHtml(word.id)}" aria-label="Play example">${speakerIcon()}</button>`,
              )
            : speakWordDetail(
                picture,
                escapeHtml(word.definition),
                escapeHtml(word.example),
              )
        }
        <div class="actions dialog-actions">
          <button type="button" class="secondary" data-action="close-speak-word">Close</button>
        </div>
      </div>
    </div>
  `;
}

function renderSpeakWordDialog() {
  if (!state.speakWordSource) return "";
  const word = wordBySource(state.words, state.speakWordSource);
  if (!word) return "";
  return speakWordDialogHtml(word);
}

function closeReaderWordDialog() {
  document.getElementById("speak-word-dialog")?.remove();
}

function showReaderWordDialog() {
  closeReaderWordDialog();
  const word = readerWordBySource(state.speakWordSource);
  const html = speakWordDialogHtml(word);
  if (!html) return;
  document.body.insertAdjacentHTML("beforeend", html);
}

function annotateReaderStory(article) {
  const byId = new Map(state.readerWords.map((item) => [item.id, item]));
  const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    if (node.parentElement?.closest("button, a, .story-toc")) continue;
    const matches = findStoryMatches(node.textContent, state.readerWords);
    if (!matches.length) continue;
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const match of matches) {
      if (match.start > cursor) fragment.append(node.textContent.slice(cursor, match.start));
      const item = byId.get(match.id) || {};
      const button = document.createElement("button");
      button.type = "button";
      button.className = "speak-passage-word";
      button.dataset.action = "speak-word";
      button.dataset.source = item.source || item.word || "";
      const strong = document.createElement("strong");
      strong.textContent = node.textContent.slice(match.start, match.end);
      button.append(strong);
      fragment.append(button);
      cursor = match.end;
    }
    if (cursor < node.textContent.length) fragment.append(node.textContent.slice(cursor));
    node.parentNode.replaceChild(fragment, node);
  }
}

async function renderSpeak(requestedDate) {
  const dates = speakingDateList();
  const dateKey = selectedSpeakDate(requestedDate);
  const pack = dateKey ? speakingPackForDate(dateKey) : null;
  if (state.speakLoop && state.speakLoopDate && state.speakLoopDate !== dateKey) stopSpeakPlayback();
  await readSpeakLearnedDates();
  if (!state.speakCalendarMonth) state.speakCalendarMonth = monthKey(dateKey);
  const datePicker = dates.length ? renderSpeakCalendar(dates, dateKey) : "";
  if (!pack) {
    main.innerHTML = `
      <h1 class="page-title">Speaking practice</h1>
      ${datePicker}
      <section class="card vocab-start">
        <p>No speaking pack is saved for ${escapeHtml(dateKey || todayKey())} yet.</p>
        <p><a href="#/review/add">Add today's 10 words</a></p>
      </section>
    `;
    return;
  }
  main.innerHTML = `
    <h1 class="page-title">Speaking practice</h1>
    ${datePicker}
    ${renderSpeakWordList(pack)}
    ${renderSpeakWordDialog()}
    <section class="card vocab-start">
      ${speakPassageToolbarHtml(state.speakLoop && state.speakLoopDate === dateKey)}
      <p class="speak-passage">${speakPassageHtml(
        pack.passage,
        pack.words.map((source) => wordBySource(state.words, source)).filter(Boolean),
      )}</p>
      <p class="muted">${wordCount(pack.passage)} words. Listen once, then say it back.</p>
    </section>
    ${renderSpeakLearnedAction(dateKey)}
  `;
}

async function renderRecall() {
  if (!state.recallQueue.length || state.recallQueueScope !== state.recallScope) {
    await readMarkedIds();
    state.recallQueue = buildRecallQueue(state.recallScope);
    state.recallQueueScope = state.recallScope;
    state.recallIndex = 0;
  }
  const word = wordById(state.recallQueue[state.recallIndex]);
  const daily = dailyCounts(await readDailyStore());
  if (!word) {
    main.innerHTML = `
      <div class="empty">
        <h1 class="page-title">Recall</h1>
        <p>${state.recallScope === "marked" ? "No marked words yet. Click a word in a story to mark it." : "No words are ready for recall."}</p>
        <p><a href="${recallBackHref()}">Back</a></p>
      </div>
    `;
    return;
  }
  state.recallChecked = false;
  main.innerHTML = `
    <section class="vocab-card quiz-card">
      <div class="vocab-top">
        <a class="back-link" href="${recallBackHref()}" aria-label="Back">Back</a>
        <strong>Recall</strong>
      </div>
      ${renderDailyStats(daily)}
      <p class="muted plan-progress">${state.recallIndex + 1} / ${state.recallQueue.length}</p>
      <p class="kicker">English meaning</p>
      <p class="recall-prompt">${escapeHtml(word.definition)}</p>
      <form id="recall-form" class="recall-form">
        <label>Type the word or phrase
          <input name="answer" autocomplete="off" spellcheck="false" />
        </label>
        <div class="actions quiz-actions" id="quiz-actions">
          <button type="submit">Check</button>
          <button type="button" class="secondary not-sure" data-action="recall-unsure">I'm not sure</button>
        </div>
      </form>
      <div id="quiz-feedback" hidden></div>
    </section>
  `;
  main.querySelector("input[name='answer']")?.focus();
}

async function finishRecall(notSure) {
  const word = wordById(state.recallQueue[state.recallIndex]);
  if (!word || state.recallChecked) return;
  const input = main.querySelector("#recall-form input[name='answer']");
  const typed = input ? input.value : "";
  if (!notSure && !typed.trim()) return;
  const result = checkRecall(typed, word);
  const correct = !notSure && result.correct;
  state.recallChecked = true;
  state.recallCorrect = correct;
  if (input) {
    input.value = word.word;
    input.disabled = true;
  }
  const question = questionForSource(word.source);
  const dailyStore = recordDailyResult(
    await readDailyStore(),
    `recall-${word.id}`,
    notSure ? "skipped" : correct ? "correct" : "wrong",
  );
  await writeStore("daily", dailyStore);
  const dailyStats = document.querySelector("#daily-stats");
  if (dailyStats) dailyStats.outerHTML = renderDailyStats(dailyCounts(dailyStore));
  if (question && !correct) {
    const vocab = await getVocabState();
    vocab.reviewSchedule = addMissedQuestion(vocab.reviewSchedule, question.id);
    await writeStore("vocabulary", syncReviewIds(vocab));
  }
  const feedback = document.querySelector("#quiz-feedback");
  feedback.hidden = false;
  feedback.innerHTML = `
    <p class="${correct ? "recall-ok" : "recall-bad"}">${correct ? "Correct." : `Answer: ${escapeHtml(word.word)}`}</p>
    <p>${escapeHtml(word.example)}</p>
    <div class="actions quiz-result-actions">
      <button type="button" class="icon-btn" data-action="play-recall" aria-label="Play ${escapeHtml(word.word)}">${speakerIcon()}</button>
      <button type="button" data-action="next-recall">Next</button>
    </div>
  `;
  document.querySelector("#quiz-actions").innerHTML = "";
}

function annotateStory(article, marked) {
  const markedSet = new Set(marked);
  const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    if (node.parentElement?.closest("button, a, .story-toc")) continue;
    const matches = findStoryMatches(node.textContent, state.words);
    if (!matches.length) continue;
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const match of matches) {
      if (match.start > cursor) fragment.append(node.textContent.slice(cursor, match.start));
      const button = document.createElement("button");
      button.type = "button";
      button.className = `story-word${markedSet.has(match.id) ? " marked" : ""}`;
      button.dataset.action = "toggle-mark";
      button.dataset.wordId = match.id;
      button.textContent = node.textContent.slice(match.start, match.end);
      fragment.append(button);
      cursor = match.end;
    }
    if (cursor < node.textContent.length) fragment.append(node.textContent.slice(cursor));
    node.parentNode.replaceChild(fragment, node);
  }
}

function renderMarkedPanel() {
  const words = state.markedIds.map((id) => wordById(id)).filter(Boolean);
  return `
    <section class="card marked-panel" id="marked-panel">
      <h2>Marked words</h2>
      <p class="muted">Click a word in the story to mark it. Click it again to remove the mark.</p>
      ${
        words.length
          ? `<ul class="marked-list">${words
              .map(
                (word) => `
                  <li>
                    <strong>${escapeHtml(word.word)}</strong>
                    <span>${escapeHtml(word.definition)}</span>
                    <button type="button" class="secondary" data-action="toggle-mark" data-word-id="${escapeHtml(word.id)}">Remove</button>
                  </li>
                `,
              )
              .join("")}</ul>
            <div class="actions">
              <button type="button" data-action="start-recall" data-scope="marked">Recall marked words</button>
            </div>`
          : "<p>No words marked yet.</p>"
      }
    </section>
  `;
}

const STORIES = {
  "night-shift": {
    file: "./content/story.html",
    lede: "An English short story about an IT technical manager learning AI. It uses the current B2 vocabulary list.",
  },
  runway: {
    file: "./content/runway.html",
    lede: "An English short story about how an IT startup finds customers, builds a product, hires a team, and watches its runway.",
  },
  "eval-set": {
    file: "./content/eval-set.html",
    lede: "An English short story about how an AI startup finds a hospital problem, builds a model, and learns to run the company around it.",
  },
  "north-harbour": {
    file: "./content/north-harbour.html",
    lede: "Angenla travels back to North Harbour after the storm. Click a bold word to hear it and see the meaning.",
    reader: true,
  },
};

function renderStoryHome() {
  main.innerHTML = `
    <p class="kicker">Reading</p>
    <h1 class="page-title">B2 Stories</h1>
    <p class="lede">Read a longer story, then the three B2 short stories.</p>
    <div class="card-grid">
      <article class="card story-card">
        <h2>The Road Back to North Harbour</h2>
        <p class="muted">Angenla brings the first supplies home. Bold words open a short meaning card.</p>
        <p><a href="#/story/north-harbour">Read this story</a></p>
      </article>
      <article class="card story-card">
        <h2>The Night Shift Model</h2>
        <p class="muted">An IT technical manager learns AI and has to decide what a model is allowed to do.</p>
        <p><a href="#/story/night-shift">Read this story</a></p>
      </article>
      <article class="card story-card">
        <h2>Runway</h2>
        <p class="muted">Two founders start an IT company and learn how a startup actually operates.</p>
        <p><a href="#/story/runway">Read this story</a></p>
      </article>
      <article class="card story-card">
        <h2>The Eval Set</h2>
        <p class="muted">An AI startup learns to draft hospital discharge notes and keep a human signature on every decision.</p>
        <p><a href="#/story/eval-set">Read this story</a></p>
      </article>
    </div>
  `;
}

async function renderStory(storyId) {
  const story = STORIES[storyId];
  if (!story) {
    renderStoryHome();
    return;
  }
  const response = await fetch(story.file);
  if (!response.ok) throw new Error("The story is not available.");
  const storyHtml = await response.text();
  if (story.reader) {
    main.innerHTML = `
      <p class="kicker"><a href="#/story">Reading</a></p>
      <p class="lede">${escapeHtml(story.lede)}</p>
      ${storyHtml}
    `;
    const reader = main.querySelector(".story");
    if (reader) annotateReaderStory(reader);
    const readerHeadings = [...main.querySelectorAll(".story h2")];
    if (readerHeadings.length) {
      const toc = document.createElement("nav");
      toc.className = "story-toc";
      toc.setAttribute("aria-label", "Story sections");
      toc.innerHTML = readerHeadings
        .map((heading, index) => {
          heading.id = `story-section-${index + 1}`;
          return `<button type="button" class="secondary" data-action="jump-story" data-target="${heading.id}">${escapeHtml(heading.textContent)}</button>`;
        })
        .join("");
      reader?.insertBefore(toc, reader.querySelector("h2"));
    }
    if (state.speakWordSource) showReaderWordDialog();
    return;
  }
  const marked = await readMarkedIds();
  main.innerHTML = `
    <p class="kicker"><a href="#/story">Reading</a></p>
    <p class="lede">${escapeHtml(story.lede)}</p>
    ${renderMarkedPanel()}
    ${storyHtml}
  `;
  const article = main.querySelector(".story");
  if (article) annotateStory(article, marked);
  const headings = [...main.querySelectorAll(".story h2")];
  if (!headings.length) return;
  const toc = document.createElement("nav");
  toc.className = "story-toc";
  toc.setAttribute("aria-label", "Story sections");
  toc.innerHTML = headings
    .map((heading, index) => {
      heading.id = `story-section-${index + 1}`;
      return `<button type="button" class="secondary" data-action="jump-story" data-target="${heading.id}">${escapeHtml(heading.textContent)}</button>`;
    })
    .join("");
  article?.insertBefore(toc, article.querySelector("h2"));
}

function dictationDateList() {
  return dictationDates(state.dictation.packs);
}

function selectedDictationDate(requested) {
  return resolveDictationDate(requested, dictationDateList(), todayKey());
}

function defaultDictationShortcut() {
  return isMacPlatform(navigator.platform, navigator.userAgent) ? "command" : "ctrl_shift";
}

function newDictationSession(dateKey, fromRetry = false) {
  return {
    date: dateKey,
    index: 0,
    input: "",
    showValidation: false,
    validation: [],
    correct: false,
    skipped: false,
    hinted: new Set(),
    clickedHints: new Set(),
    playing: false,
    currentTime: 0,
    duration: 0,
    rate: Number(state.settings.dictationRate) || 1,
    loopCount: startDictationLoop(state.settings.dictationLoop),
    loopRemaining: startDictationLoop(state.settings.dictationLoop),
    shortcut: state.settings.dictationShortcut || defaultDictationShortcut(),
    startTime: 0,
    dictationStarted: false,
    skipAutoPlay: true,
    fromRetry,
    fromNavigation: true,
    results: [],
    finished: false,
    attempt: null,
  };
}

function clearDictationLoopTimer() {
  if (!state.dictationLoopTimer) return;
  clearTimeout(state.dictationLoopTimer);
  state.dictationLoopTimer = 0;
}

function stopDictationPlayback() {
  clearDictationLoopTimer();
  state.dictationPlayer.pause();
  if (state.dictationSession) state.dictationSession.playing = false;
}

function keepDictationAudio() {
  if (state.dictationSession) state.dictationSession.skipAutoPlay = true;
}

function currentDeviceId() {
  const key = "english-practice-device";
  let id = "";
  try {
    id = localStorage.getItem(key) || "";
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : `device-${Date.now()}`;
      localStorage.setItem(key, id);
    }
  } catch {
    id = `device-${Date.now()}`;
  }
  return id;
}

function currentTerminal() {
  return detectTerminal({
    userAgent: navigator.userAgent,
    width: window.innerWidth,
  });
}

async function renderDictationHistoryPage(requestedDate = "") {
  stopDictationPlayback();
  state.dictationCalendarOpen = false;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : "";
  state.dictationHistoryDate = date;
  const saved = (await readStore("dictationAttempts", { items: [] })) || { items: [] };
  const savedWords = (await readStore("writeWords", { items: [] })) || { items: [] };
  if (!state.dictationHistoryCalendarMonth) {
    state.dictationHistoryCalendarMonth = (date || todayKey()).slice(0, 7);
  }
  main.innerHTML = renderDictationHistory({
    items: filterDictationHistory(saved.items, { date }).filter((item) => item.dialogueId),
    words: (savedWords.items || []).filter((item) => !date || item.date === date),
    date,
    calendarOpen: state.dictationHistoryCalendarOpen,
    month: state.dictationHistoryCalendarMonth,
    today: todayKey(),
  });
}

async function renderWriteWordsPage(requestedDate = "") {
  stopDictationPlayback();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : "";
  const saved = (await readStore("writeWords", { items: [] })) || { items: [] };
  main.innerHTML = renderWriteWordsByDate({
    groups: groupWriteWordsByDate(saved.items, date),
    date,
  });
}

async function exportPracticeCache() {
  const text = serializePracticeCache({
    exportedAt: new Date().toISOString(),
    deviceId: currentDeviceId(),
    terminal: currentTerminal(),
    stores: await readAllStores(),
    settings: state.settings,
    notice: localStorage.getItem("english-practice-notice") || "",
  });
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "english-practice-cache.txt";
  link.click();
  URL.revokeObjectURL(url);
  state.cacheSyncMessage = "Cache exported as english-practice-cache.txt.";
  await renderSettings();
}

async function importPracticeCache(file) {
  const incoming = parsePracticeCache(await file.text());
  const merged = mergePracticeCache(
    {
      stores: await readAllStores(),
      settings: state.settings,
      notice: localStorage.getItem("english-practice-notice") || "",
    },
    incoming,
  );
  const saved = await writeAllStores(merged.stores);
  if (!saved) throw new Error("The merged cache could not be saved in this browser.");
  if (merged.notice === "dismissed") localStorage.setItem("english-practice-notice", "dismissed");
  await hydrateLexicon();
  state.markedIds = ((await readStore("marks", { ids: [] })) || { ids: [] }).ids || [];
  state.speakLearnedDates = learnedDateSet(await readStore("speak-learned", { dates: [] }));
  await readDictationCompletedDates();
  state.cacheSyncMessage = "Cache imported and merged with this terminal.";
}

async function readDictationCompletedDates() {
  const saved = await readStore("dictation-completed", { ids: [], dates: [] });
  state.dictationCompletedDates = completedDictationDates(saved);
  state.dictationCompletedIds = completedDialogueIds(saved);
  const writeSaved = await readStore("write-completed", { ids: [] });
  state.writeCompletedIds = completedDialogueIds(writeSaved);
  const reviewSaved = await readStore("write-review", { items: {}, graduated: [] });
  let reviewItems = { ...(reviewSaved?.items || {}) };
  const graduated = [...new Set((reviewSaved?.graduated || []).map((id) => String(id).padStart(3, "0")))].sort();
  const today = todayKey();
  const now = Date.now();
  for (const id of missingWriteReviewIds(reviewItems, state.writeCompletedIds, graduated)) {
    reviewItems = addWriteReview(reviewItems, id, { now, date: today });
  }
  state.writeReview = reviewItems;
  state.writeReviewGraduated = graduated;
  if (
    JSON.stringify(reviewItems) !== JSON.stringify(reviewSaved?.items || {}) ||
    JSON.stringify(graduated) !== JSON.stringify(reviewSaved?.graduated || [])
  ) {
    await writeStore("write-review", { items: reviewItems, graduated });
  }
  return state.dictationCompletedIds;
}

async function markWriteCompleted(dialogueId) {
  const saved = await readStore("write-completed", { ids: [] });
  state.writeCompletedIds = markDialoguePracticed(saved, dialogueId);
  await writeStore("write-completed", { ids: state.writeCompletedIds });
  const reviewSaved = await readStore("write-review", { items: {}, graduated: [] });
  const graduated = reviewSaved?.graduated || [];
  if (graduated.includes(String(dialogueId).padStart(3, "0"))) {
    state.writeReview = reviewSaved?.items || {};
    state.writeReviewGraduated = graduated;
    return;
  }
  state.writeReview = addWriteReview(reviewSaved?.items || {}, dialogueId, {
    now: Date.now(),
    date: todayKey(),
  });
  state.writeReviewGraduated = graduated;
  await writeStore("write-review", { items: state.writeReview, graduated });
}

async function saveWriteReviewResult(dialogueId, correct) {
  const reviewSaved = await readStore("write-review", { items: {}, graduated: [] });
  const key = String(dialogueId).padStart(3, "0");
  state.writeReview = applyWriteReviewResult(reviewSaved?.items || {}, dialogueId, correct, Date.now());
  const graduated = [...new Set([...(reviewSaved?.graduated || []), ...(!state.writeReview[key] && correct ? [key] : [])])].sort();
  state.writeReviewGraduated = graduated;
  await writeStore("write-review", { items: state.writeReview, graduated });
}

function currentBecPack(dialogueId = state.dictationSession?.date) {
  return packForDialogue(state.bec.dialogues, dialogueId);
}

function currentDictationLine() {
  const pack = currentBecPack();
  return pack?.lines[state.dictationSession.index] || null;
}

function becWordDialogHtml() {
  if (!state.speakWordSource) return "";
  const word = becWordBySource(state.bec.words, state.speakWordSource);
  if (!word) return "";
  return speakWordDialogHtml(word);
}

async function renderDictationHome() {
  await readDictationCompletedDates();
  const themes = themesFromPacks(state.bec.dialogues).map((theme) => {
    const progress = themeProgress(state.bec.dialogues, state.dictationCompletedIds, theme.name);
    return { ...theme, practiced: progress.practiced, total: progress.total };
  });
  const dueIds = dueWriteReviewIds(state.writeReview);
  const reviews = dueIds
    .map((id) => packForDialogue(state.bec.dialogues, id))
    .filter(Boolean)
    .map((pack) => ({
      id: pack.id,
      title: pack.title,
      completedDate: state.writeReview[pack.id]?.completedDate || "",
    }));
  main.innerHTML = renderDictationThemes({ themes, reviews });
}

async function renderDictationTheme(slug) {
  await readDictationCompletedDates();
  const theme = themeBySlug(state.bec.dialogues, slug);
  if (!theme) {
    location.hash = "#/dictation";
    return;
  }
  main.innerHTML = renderDictationThemeList({
    theme: theme.name,
    dialogues: theme.dialogues.map((dialogue) => ({
      ...dialogue,
      writeDone: isDialoguePracticed(state.writeCompletedIds, dialogue.id),
      dictationDone: isDialoguePracticed(state.dictationCompletedIds, dialogue.id),
      reviewDue: dueWriteReviewIds(state.writeReview).includes(dialogue.id),
    })),
  });
}

function currentDialogueRoute() {
  const parts = route();
  return {
    id: parts[1] || "",
    tab: dialoguePracticeTab(parts[2] || ""),
    result: parts[2] === "result",
  };
}

function resetWriteSession() {
  state.writeSession = null;
}

function sameDialoguePracticeRoute(routeKey, dialogueId) {
  return routeKey === `dictation/${dialogueId}` || String(routeKey || "").startsWith(`dictation/${dialogueId}/`);
}

function ensureWriteSession(pack) {
  if (!state.writeSession || state.writeSession.dialogueId !== pack.id) {
    state.writeSession = createWriteSession(pack);
  }
  return state.writeSession;
}

function writeAudioSrc(pack, session) {
  const lineIndex = session.lineIndexes[session.index] ?? session.index;
  return currentDictationAudio(pack, lineIndex);
}

function bindWritePlayer(pack, autoPlay) {
  const session = state.writeSession;
  const player = state.dictationPlayer;
  if (!session || session.phase === "ready" || session.phase === "cloze" || session.phase === "done") return;
  const src = writeAudioSrc(pack, session);
  player.onended = () => {
    if (state.writeSession !== session) return;
    session.playing = false;
    session.heard = true;
    session.skipAutoPlay = true;
    const button = document.querySelector("[data-action='write-replay']");
    if (button) {
      button.textContent = "Play";
      button.setAttribute("aria-label", "Replay");
    }
    if (session.phase === "listen" || session.phase === "type") {
      renderWrite(pack);
    }
  };
  player.onerror = () => {
    session.playing = false;
  };
  const srcChanged = player.getAttribute("data-src") !== src;
  let started = false;
  const start = () => {
    if (started || state.writeSession !== session) return;
    started = true;
    player.play().then(() => {
      session.playing = true;
      const button = document.querySelector("[data-action='write-replay']");
      if (button) {
        button.textContent = "Pause";
        button.setAttribute("aria-label", "Pause");
      }
    }).catch(() => {
      session.playing = false;
    });
    if (session.phase === "type") document.querySelector("#write-input")?.focus();
  };
  player.oncanplay = autoPlay ? start : null;
  if (srcChanged) {
    player.src = src;
    player.setAttribute("data-src", src);
    player.load();
  } else if (autoPlay && player.readyState >= 2) {
    start();
  }
}

function replayWrite() {
  const session = state.writeSession;
  const player = state.dictationPlayer;
  if (!session || !player) return;
  if (player.ended || player.currentTime >= (player.duration || 0)) player.currentTime = 0;
  player.play().then(() => {
    session.playing = true;
  }).catch(() => {
    session.playing = false;
  });
}

async function renderWrite(pack) {
  const session = ensureWriteSession(pack);
  const autoPlay = writeAutoPlayOnRender({
    phase: session.phase,
    fromNavigation: Boolean(session.fromNavigation),
    skipAutoPlay: session.skipAutoPlay,
  });
  session.fromNavigation = false;
  document.body.classList.toggle("write-focus", writePracticeFocus(session.phase));
  document.body.classList.toggle("write-typing", session.phase === "type");
  main.innerHTML = renderDialoguePractice({
    pack,
    tab: "write",
    writeHtml: renderWritePractice({ pack, session, words: state.bec.words }),
  });
  bindWritePlayer(pack, autoPlay);
  if (session.phase === "type") document.querySelector("#write-input")?.focus();
}

async function advanceWriteAfterTyping(pack) {
  const session = state.writeSession;
  if (!session?.typing?.complete) return;
  state.writeSession = startWriteUnscramble(session, pack);
  await renderWrite(pack);
}

async function handleWriteEnter() {
  const pack = currentBecPack(currentDialogueRoute().id);
  const session = state.writeSession;
  if (!pack || !session) return;
  if (session.phase === "ready") {
    state.writeSession = beginWritePractice(session, pack);
    await renderWrite(pack);
    return;
  }
  if (session.phase === "listen") {
    stopDictationPlayback();
    state.writeSession = startWriteTyping(session, pack);
    state.writeSession.playing = false;
    await renderWrite(pack);
    return;
  }
  if (session.phase === "type" && session.typing.complete) {
    await advanceWriteAfterTyping(pack);
    return;
  }
  if (session.phase === "review") {
    await confirmWriteWords();
  }
}

async function confirmWriteWords() {
  const pack = currentBecPack(currentDialogueRoute().id);
  const session = state.writeSession;
  if (!pack || !session || session.phase !== "review") return;
  const saved = (await readStore("writeWords", { items: [] })) || { items: [] };
  saved.items = addWriteUnknownWords(saved.items, {
    words: session.selectedWords || [],
    date: todayKey(),
    dialogueId: pack.id,
  });
  await writeStore("writeWords", saved);
  state.writeSession = finishWriteLine(session, pack, state.bec.words);
  await renderWrite(pack);
}

function markDictationHints() {
  const line = currentDictationLine();
  if (!line || !state.dictationSession) return;
  const next = new Set(state.dictationSession.hinted);
  for (const hint of extractProperNounHints(line.text)) next.add(cleanText(hint.name));
  state.dictationSession.hinted = next;
}

function bindDictationPlayer(pack, autoPlay) {
  const session = state.dictationSession;
  const player = state.dictationPlayer;
  const src = currentDictationAudio(pack, session.index);
  player.onended = () => {
    if (state.dictationSession !== session) return;
    const loop = nextDictationLoop(session.loopRemaining);
    session.loopRemaining = loop.remaining;
    if (loop.again) {
      clearDictationLoopTimer();
      state.dictationLoopTimer = setTimeout(() => replayDictation(), 500);
      return;
    }
    session.playing = false;
    const button = document.querySelector("[data-action='dictation-toggle']");
    if (button) {
      button.textContent = "Play";
      button.setAttribute("aria-label", "Play");
    }
  };
  player.ontimeupdate = () => {
    session.currentTime = player.currentTime;
    const time = document.querySelector("#dictation-time");
    if (time) time.textContent = `${formatClock(session.currentTime)} / ${formatClock(session.duration)}`;
  };
  player.onloadedmetadata = () => {
    session.duration = player.duration;
    const time = document.querySelector("#dictation-time");
    if (time) time.textContent = `${formatClock(session.currentTime)} / ${formatClock(session.duration)}`;
  };
  player.onerror = () => {
    session.playing = false;
  };
  const srcChanged = player.getAttribute("data-src") !== src;
  let started = false;
  const start = () => {
    if (started || state.dictationSession !== session) return;
    started = true;
    session.loopRemaining = startDictationLoop(session.loopCount);
    player.play().then(() => {
      session.playing = true;
      const button = document.querySelector("[data-action='dictation-toggle']");
      if (button) {
        button.textContent = "Pause";
        button.setAttribute("aria-label", "Pause");
      }
    }).catch(() => {
      session.playing = false;
      const button = document.querySelector("[data-action='dictation-toggle']");
      if (button) {
        button.textContent = "Play";
        button.setAttribute("aria-label", "Play");
      }
    });
    document.querySelector("#dictation-input")?.focus();
  };
  if (autoPlay) player.addEventListener("canplay", start, { once: true });
  if (srcChanged) {
    player.src = src;
    player.setAttribute("data-src", src);
    player.load();
  } else if (autoPlay && player.readyState >= 2) {
    start();
  }
  player.playbackRate = session.rate;
}

function replayDictation() {
  const session = state.dictationSession;
  if (!session) return;
  clearDictationLoopTimer();
  if (session.loopRemaining === 0) session.loopRemaining = startDictationLoop(session.loopCount);
  state.dictationPlayer.currentTime = 0;
  state.dictationPlayer.play().then(() => {
    session.playing = true;
  }).catch(() => {
    session.playing = false;
  });
}

async function finishDictation(pack) {
  const session = state.dictationSession;
  const duration = Math.round((Date.now() - (session.startTime || Date.now())) / 1000);
  const completedAt = new Date().toISOString();
  const terminal = currentTerminal();
  const deviceId = currentDeviceId();
  const attempt = {
    id: `${pack.id}-${completedAt}-${deviceId}`,
    dialogueId: pack.id,
    title: pack.title,
    theme: pack.theme,
    date: todayKey(),
    duration,
    completedAt,
    terminal,
    deviceId,
    correctCount: session.results.filter((item) => item.correct).length,
    totalCount: pack.lines.length,
    expanded: null,
    lines: pack.lines.map((line, index) => {
      const result = session.results.find((item) => item.index === index) || {
        userInput: "",
        correct: false,
        skipped: true,
      };
      return {
        text: line.text,
        gloss: line.gloss,
        userInput: result.userInput,
        correct: result.correct,
        skipped: result.skipped,
      };
    }),
  };
  session.finished = true;
  session.attempt = attempt;
  const saved = (await readStore("dictationAttempts", { items: [] })) || { items: [] };
  saved.items = [attempt, ...(saved.items || [])].slice(0, 500);
  await writeStore("dictationAttempts", saved);
  const completed = await readStore("dictation-completed", { ids: [], dates: [] });
  state.dictationCompletedIds = markDialoguePracticed(completed, pack.id);
  state.dictationCompletedDates = completedDictationDates(completed);
  await writeStore("dictation-completed", {
    ids: state.dictationCompletedIds,
    dates: state.dictationCompletedDates,
  });
  location.hash = `#/dictation/${pack.id}/result`;
}

async function renderWriteReview(dialogueId) {
  const pack = packForDialogue(state.bec.dialogues, dialogueId);
  if (!pack) {
    location.hash = "#/dictation";
    return;
  }
  await readDictationCompletedDates();
  if (!dueWriteReviewIds(state.writeReview).includes(pack.id)) {
    location.hash = `#/dictation/${pack.id}`;
    return;
  }
  stopDictationPlayback();
  state.writeSession = { ...createWriteSession(pack), review: true };
  await renderWrite(pack);
}

async function renderDictation(requestedId, showResult = false, tab = "write") {
  const pack = packForDialogue(state.bec.dialogues, requestedId);
  if (!pack) {
    location.hash = "#/dictation";
    return;
  }
  if (!state.dictationSession || state.dictationSession.date !== pack.id) {
    stopDictationPlayback();
    state.dictationSession = newDictationSession(pack.id);
  }
  state.dictationSession = startDictationTimer(state.dictationSession, tab);
  await readDictationCompletedDates();
  if (showResult && state.dictationSession.attempt) {
    stopDictationPlayback();
    main.innerHTML = renderDictationResult({ pack, attempt: state.dictationSession.attempt });
    return;
  }
  if (showResult) {
    location.hash = `#/dictation/${pack.id}/dictation`;
    return;
  }
  if (tab === "write") {
    stopSpeakPlayback();
    await renderWrite(pack);
    return;
  }
  if (tab === "speak") {
    stopDictationPlayback();
    main.innerHTML = renderDialoguePractice({
      pack,
      tab: "speak",
      speakHtml: renderDialogueSpeak({
        pack,
        words: state.bec.words,
        loopingWords: state.speakLoopWords && state.speakLoopDialogueId === pack.id,
        loopingDialogue: state.speakLoopDialogue && state.speakLoopDialogueId === pack.id,
        wordDialogHtml: becWordDialogHtml(),
      }),
    });
    return;
  }
  const session = state.dictationSession;
  const autoPlay = dictationAutoPlayOnRender({
    fromNavigation: Boolean(session.fromNavigation),
    skipAutoPlay: session.skipAutoPlay,
    correct: session.correct,
    skipped: session.skipped,
  });
  session.fromNavigation = false;
  session.skipAutoPlay = false;
  main.innerHTML = renderDialoguePractice({
    pack,
    tab: "dictation",
    dictationHtml: renderDictationPractice({ pack, session }),
  });
  bindDictationPlayer(pack, autoPlay);
  if (!session.correct && !session.skipped) {
    const input = document.querySelector("#dictation-input");
    input?.focus();
    if (session.showValidation && input) {
      const caret = firstDictationErrorCaret(session.input, pack.lines[session.index].text);
      if (caret !== null) input.setSelectionRange(caret, caret);
    }
  }
}

async function handleDictationEnter() {
  const session = state.dictationSession;
  const pack = currentBecPack(session?.date);
  if (!session || !pack) return;
  const line = pack.lines[session.index];
  if (session.correct || session.skipped) {
    markDictationHints();
    if (session.index >= pack.lines.length - 1) {
      await finishDictation(pack);
      return;
    }
    session.index += 1;
    session.input = "";
    session.showValidation = false;
    session.validation = [];
    session.correct = false;
    session.skipped = false;
    session.clickedHints = new Set();
    session.currentTime = 0;
    session.duration = 0;
    session.skipAutoPlay = false;
    await renderDictation(session.date, false, "dictation");
    return;
  }
  const input = document.querySelector("#dictation-input");
  session.input = input ? input.value : session.input;
  const checked = validateDictation(session.input, line.text);
  session.validation = checked.words;
  session.correct = checked.correct;
  session.showValidation = true;
  session.skipAutoPlay = true;
  stopDictationPlayback();
  if (checked.correct) {
    session.results = session.results.filter((item) => item.index !== session.index);
    session.results.push({
      index: session.index,
      userInput: session.input,
      correct: true,
      skipped: false,
    });
  }
  await renderDictation(session.date, false, "dictation");
}

async function render() {
  closeReaderWordDialog();
  stopSpeakPlayback();
  stopDictationPlayback();
  document.body.classList.remove("write-typing");
  document.body.classList.remove("write-focus");
  document.body.classList.remove("bec-learn-focus");
  if (state.dictationSession) {
    state.dictationSession.fromNavigation = true;
    state.dictationSession.skipAutoPlay = true;
  }
  if (state.writeSession) {
    state.writeSession.fromNavigation = true;
  }
  applyTheme();
  applyFontScale();
  offlineBanner.hidden = !state.usedCache;
  const parts = route();
  if (!(parts[0] === "vocabulary" && parts[1] === "bec" && parts[2] !== "words")) {
    state.becLearnStarted = false;
  }
  const previousRouteKey = state.lastRouteKey;
  try {
    if (!state.publishedWords.length) {
      const [words, vocabulary, schedule, bec, northHarbour] = await Promise.all([
        loadJson("./content/words.json"),
        loadJson("./content/vocabulary.json"),
        loadJson("./content/schedule.json"),
        loadJson("./content/bec.json"),
        loadJson("./content/north-harbour.json"),
      ]);
      state.publishedWords = words.words || [];
      state.publishedQuestions = vocabulary.questions || [];
      state.schedule = schedule;
      state.bec = { words: bec.words || [], dialogues: bec.dialogues || [] };
      if (isLocalPracticeHost(location.hostname)) {
        try {
          const localResponse = await fetch("./content/bec-local.json");
          if (localResponse.ok) state.bec = mergeLocalBecPack(state.bec, await localResponse.json());
        } catch {
          // Local practice content is optional.
        }
      }
      state.readerWords = northHarbour.words || [];
      await hydrateLexicon();
    }
    if (parts[0] === "story" && parts[1] === "recall") {
      state.recallScope = "marked";
      await renderRecall();
      return;
    }
    if (parts[0] === "story" && parts[1]) {
      await renderStory(parts[1]);
      return;
    }
    if (parts[0] === "story") {
      renderStoryHome();
      return;
    }
    if (parts[0] === "speak") {
      location.hash = "#/dictation";
      return;
    }
    if (parts[0] === "dictation" && parts[1] === "history") {
      await renderDictationHistoryPage(parts[2] || "");
      return;
    }
    if (parts[0] === "dictation" && parts[1] === "words") {
      await renderWriteWordsPage(parts[2] || "");
      return;
    }
    if (parts[0] === "dictation" && parts[1] === "theme") {
      await renderDictationTheme(parts[2] || "");
      return;
    }
    if (parts[0] === "dictation" && parts[1] && parts[2] === "review") {
      resetWriteSession();
      await renderWriteReview(parts[1]);
      return;
    }
    if (parts[0] === "dictation" && parts[1]) {
      if (!sameDialoguePracticeRoute(previousRouteKey, parts[1])) resetWriteSession();
      await renderDictation(parts[1], parts[2] === "result", dialoguePracticeTab(parts[2] || ""));
      return;
    }
    if (parts.length === 0 || (parts[0] === "dictation" && !parts[1])) {
      await renderDictationHome();
      return;
    }
    stopDictationPlayback();
    state.dictationCalendarOpen = false;
    stopSpeakPlayback();
    state.speakWordSource = "";
    state.speakCalendarMonth = "";
    state.speakCalendarOpen = false;
    if (parts[0] === "vocabulary" && parts.length === 1) await renderVocabularyHome();
    else if (parts[0] === "vocabulary" && parts[1] === "bec" && parts[2] === "words") await renderBecWords(parts[3] || "total");
    else if (parts[0] === "vocabulary" && parts[1] === "bec") await renderBecLearn();
    else if (parts[0] === "vocabulary" && parts[1] === "ielts") renderIeltsVocabulary();
    else if (parts[0] === "vocabulary" && parts[1] === "practice") location.hash = "#/review/continue";
    else if (parts[0] === "vocabulary" && parts[1] === "recall") location.hash = "#/review/recall-all";
    else if (parts[0] === "vocabulary" && parts[1] === "meaning") location.hash = "#/review/meaning";
    else if (parts[0] === "vocabulary" && parts[1] === "phrases" && parts[2] === "practice") location.hash = "#/review/phrases/practice";
    else if (parts[0] === "vocabulary" && parts[1] === "phrases" && parts[2] === "recall") location.hash = "#/review/phrases/recall";
    else if (parts[0] === "vocabulary" && parts[1] === "phrases") location.hash = "#/review/phrases";
    else if (parts[0] === "review" && parts[1] === "continue") {
      state.practicePool = "all";
      await renderPractice("practice");
    }
    else if (parts[0] === "review" && parts[1] === "meaning") await renderMeaning();
    else if (parts[0] === "review" && parts[1] === "recall-all") {
      state.recallScope = "all";
      await renderRecall();
    }
    else if (parts[0] === "review" && parts[1] === "phrases" && parts[2] === "practice") {
      state.practicePool = "phrases";
      await renderPractice("practice");
    }
    else if (parts[0] === "review" && parts[1] === "phrases" && parts[2] === "recall") {
      state.recallScope = "phrases";
      await renderRecall();
    }
    else if (parts[0] === "review" && parts[1] === "phrases") await renderPhraseHome();
    else if (parts[0] === "review" && parts[1] === "practice") await renderPractice("review");
    else if (parts[0] === "review" && parts[1] === "plan") await renderPractice("plan");
    else if (parts[0] === "review" && parts[1] === "recall") {
      state.recallScope = "plan";
      await renderRecall();
    }
    else if (parts[0] === "review" && parts[1] === "add") await renderAddWords();
    else if (parts[0] === "review") await renderReviewHome();
    else if (parts[0] === "settings") await renderSettings();
    else await renderVocabularyHome();
  } catch (error) {
    renderError(error.message || "The page could not load.");
  } finally {
    state.lastRouteKey = parts.join("/");
  }
}

function refreshChoices(question) {
  const grid = document.querySelector("#choice-grid");
  if (grid) grid.innerHTML = question.options.map((option) => renderOption(question, option)).join("");
}

function questionById(id) {
  return state.vocabulary.questions.find((item) => item.id === id) || null;
}

async function activeQuestion() {
  const vocab = await getVocabState();
  return { vocab, question: questionById(state.currentQuestionId) || currentQuestion(vocab) };
}

function adjacentLevel(level, direction) {
  const index = LEVELS.indexOf(level) + direction;
  if (index < 0 || index >= LEVELS.length) return level;
  const next = LEVELS[index];
  return questionsForLevel(next).length ? next : level;
}

async function checkQuiz(notSure) {
  const { vocab, question } = await activeQuestion();
  if (!question) return;
  if (!notSure && !state.selectedOption) return;
  state.quizChecked = true;
  const chosen = notSure ? "" : state.selectedOption;
  const correct = chosen === question.answer;
  if (notSure) state.selectedOption = question.answer;
  document.querySelector("#quiz-stem").innerHTML = filledStem(question);
  const stemRow = document.querySelector(".stem-row");
  if (stemRow && !stemRow.querySelector("[data-action='play-sentence']")) {
    stemRow.insertAdjacentHTML(
      "beforeend",
      `<button type="button" class="icon-btn stem-play" data-action="play-sentence" aria-label="Play sentence">${speakerIcon()}</button>`,
    );
  }
  state.expanded[question.answer] = true;
  if (!correct && chosen) state.expanded[chosen] = true;
  refreshChoices(question);
  const feedback = document.querySelector("#quiz-feedback");
  feedback.hidden = false;
  feedback.innerHTML = `
    <div class="actions quiz-result-actions">
      <button type="button" data-action="next-question">Next</button>
      <label class="review-check"><input type="checkbox" data-action="review-later" ${!correct || Boolean(vocab.reviewSchedule?.[question.id]) ? "checked" : ""} /> Review later</label>
    </div>
  `;
  document.querySelector("#quiz-actions").innerHTML = "";

  vocab.seen = [...new Set([...(vocab.seen || []), question.id])];
  const dailyStore = recordDailyResult(
    await readDailyStore(),
    question.id,
    notSure ? "skipped" : correct ? "correct" : "wrong",
  );
  await writeStore("daily", dailyStore);
  const dailyStats = document.querySelector("#daily-stats");
  if (dailyStats) dailyStats.outerHTML = renderDailyStats(dailyCounts(dailyStore));
  if (!correct) vocab.reviewSchedule = addMissedQuestion(vocab.reviewSchedule, question.id);
  else if (state.quizMode === "review") vocab.reviewSchedule = applyReviewResult(vocab.reviewSchedule, question.id, true);
  if (state.quizMode === "plan") {
    const dateKey = todayKey();
    const progress = await readPlanProgress();
    const done = new Set(progress[dateKey]?.done || []);
    done.add(question.id);
    progress[dateKey] = { done: [...done] };
    await writeStore("plan", progress);
  }
  Object.assign(vocab, syncReviewIds(vocab));
  if (correct) {
    vocab.streakCorrect = (vocab.streakCorrect || 0) + 1;
    vocab.streakWrong = 0;
    if (vocab.streakCorrect >= 5 && state.quizMode === "practice") {
      const nextLevel = adjacentLevel(vocab.level, 1);
      if (nextLevel !== vocab.level) {
        vocab.level = nextLevel;
        state.settings.level = nextLevel;
        writeSettings(state.settings);
        state.levelNotice = `Level changed to ${nextLevel}.`;
      }
      vocab.streakCorrect = 0;
    }
  } else {
    vocab.streakWrong = (vocab.streakWrong || 0) + 1;
    vocab.streakCorrect = 0;
    if (vocab.streakWrong >= 3 && state.quizMode === "practice") {
      const nextLevel = adjacentLevel(vocab.level, -1);
      if (nextLevel !== vocab.level) {
        vocab.level = nextLevel;
        state.settings.level = nextLevel;
        writeSettings(state.settings);
        state.levelNotice = `Level changed to ${nextLevel}.`;
      }
      vocab.streakWrong = 0;
    }
  }
  const saved = await writeStore("vocabulary", vocab);
  storageBanner.hidden = saved;
}

document.addEventListener("keydown", async (event) => {
  if (route()[0] === "dictation" && currentDialogueRoute().tab === "write" && state.writeSession) {
    const session = state.writeSession;
    if (event.key === "Escape" && session.phase === "listen") {
      event.preventDefault();
      stopDictationPlayback();
      state.writeSession = {
        ...session,
        phase: "ready",
        playing: false,
        skipAutoPlay: true,
      };
      await renderWrite(currentBecPack(session.dialogueId));
      return;
    }
    if (event.key === "Escape" && session.phase === "type") {
      event.preventDefault();
      stopDictationPlayback();
      state.writeSession = {
        ...session,
        phase: "listen",
        playing: false,
        skipAutoPlay: true,
      };
      await renderWrite(currentBecPack(session.dialogueId));
      return;
    }
    if (event.key === " " && session.phase !== "ready" && session.phase !== "type" && session.phase !== "unscramble") {
      event.preventDefault();
      replayWrite();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      await handleWriteEnter();
      return;
    }
    if (session.phase === "type") {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Backspace" || event.key === " " || event.key.length === 1) {
        event.preventDefault();
        session.typing = applyWriteKey(session.typing, event.key);
        if (session.typing.complete) {
          await advanceWriteAfterTyping(currentBecPack(session.dialogueId));
          return;
        }
        await renderWrite(currentBecPack(session.dialogueId));
      }
      return;
    }
    if (session.phase === "unscramble" && event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      session.unscramble = typeWriteUnscrambleLetter(session.unscramble, event.key);
      if (session.unscramble.complete) session.phase = "review";
      await renderWrite(currentBecPack(session.dialogueId));
      return;
    }
    if (session.phase === "review" && (event.key === "r" || event.key === "R")) {
      event.preventDefault();
      const pack = currentBecPack(session.dialogueId);
      state.writeSession = startWriteTyping({ ...session, phase: "listen" }, pack);
      await renderWrite(pack);
      return;
    }
  }
  if (
    route()[0] === "dictation" &&
    currentDialogueRoute().tab === "dictation" &&
    state.dictationSession &&
    !state.dictationSession.finished
  ) {
    const isMac = isMacPlatform(navigator.platform, navigator.userAgent);
    if (isReplayShortcut(event, state.dictationSession.shortcut, isMac)) {
      event.preventDefault();
      replayDictation();
      return;
    }
    if (event.key === "Enter") {
      const tag = event.target?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT") return;
      event.preventDefault();
      await handleDictationEnter();
      return;
    }
  }
  if (event.key !== "Escape") return;
  if (state.dictationCalendarOpen) {
    state.dictationCalendarOpen = false;
    keepDictationAudio();
    if (route()[0] === "dictation") await renderDictation(route()[1], route()[2] === "result", currentDialogueRoute().tab);
    return;
  }
  if (state.speakWordSource) {
    state.speakWordSource = "";
    if (route()[0] === "dictation" && route()[2] === "speak") await renderDictation(route()[1], false, "speak");
    return;
  }
  if (!state.speakCalendarOpen) return;
  state.speakCalendarOpen = false;
  if (route()[0] === "speak") await renderSpeak(route()[1]);
});

document.addEventListener("input", (event) => {
  if (event.target.id !== "dictation-input" || !state.dictationSession) return;
  state.dictationSession.input = event.target.value;
  if (state.dictationSession.showValidation) {
    state.dictationSession.showValidation = false;
    const diff = document.querySelector(".dictation-diff");
    if (diff) diff.remove();
  }
});

document.addEventListener("keydown", async (event) => {
  if (event.target?.id !== "dictation-input" || event.key !== "Enter") return;
  event.preventDefault();
  await handleDictationEnter();
});

document.addEventListener("change", async (event) => {
  if (event.target.id === "cache-import-file") {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      await importPracticeCache(file);
    } catch (error) {
      state.cacheSyncMessage = error.message || "The cache file could not be imported.";
    }
    await renderSettings();
    return;
  }
  const dictationSetting = event.target.dataset.dictation;
  if (dictationSetting && state.dictationSession) {
    if (dictationSetting === "rate") {
      state.dictationSession.rate = Number(event.target.value) || 1;
      state.settings.dictationRate = state.dictationSession.rate;
      state.dictationPlayer.playbackRate = state.dictationSession.rate;
      if (state.dictationSession.playing) replayDictation();
    }
    if (dictationSetting === "loop") {
      state.dictationSession.loopCount = startDictationLoop(event.target.value);
      state.dictationSession.loopRemaining = state.dictationSession.loopCount;
      state.settings.dictationLoop = state.dictationSession.loopCount;
      if (state.dictationSession.playing) replayDictation();
    }
    if (dictationSetting === "shortcut") {
      state.dictationSession.shortcut = event.target.value;
      state.settings.dictationShortcut = event.target.value;
    }
    writeSettings(state.settings);
    return;
  }
  const setting = event.target.dataset.setting;
  if (!setting) return;
  let value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
  state.settings[setting] = value;
  writeSettings(state.settings);
  if (setting === "voice" || setting === "autoPlay" || setting === "autoCheck") {
    await renderSettings();
  }
});

document.addEventListener("submit", async (event) => {
  if (event.target.id === "recall-form") {
    event.preventDefault();
    await finishRecall(false);
    return;
  }
  if (event.target.id === "add-words-form") {
    event.preventDefault();
    const form = new FormData(event.target);
    const dateKey = String(form.get("date") || "");
    const wordsText = String(form.get("words") || "");
    try {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) throw new Error("Choose a study date.");
      if (currentGroups().some((group) => group.date === dateKey)) {
        throw new Error("That date already has a word group.");
      }
      const parsed = parseDailyWords(wordsText, dateKey);
      const existing = new Set(state.words.map((item) => item.source.toLowerCase()));
      const existingIds = new Set(state.words.map((item) => item.id));
      const words = parsed.entries.map((entry) => wordFromEntry(entry));
      for (const word of words) {
        if (existing.has(word.source.toLowerCase())) throw new Error(`"${word.source}" is already in the list.`);
        if (!word.id || existingIds.has(word.id)) throw new Error(`"${word.source}" cannot be saved.`);
        existing.add(word.source.toLowerCase());
        existingIds.add(word.id);
      }
      state.localWords = [...state.localWords, ...words];
      state.localGroups = [...state.localGroups, { date: dateKey, words: parsed.words }];
      const saved = await writeStore("lexicon", { words: state.localWords, groups: state.localGroups });
      if (!saved) throw new Error("The words could not be saved in this browser.");
      await hydrateLexicon();
      location.hash = "#/review";
    } catch (error) {
      await renderAddWords(error.message || "The words could not be saved.", { date: dateKey, words: wordsText });
    }
    return;
  }
  if (event.target.id === "dictation-history-filter") {
    event.preventDefault();
    const date = String(new FormData(event.target).get("history-date") || "");
    state.dictationHistoryDate = date;
    location.hash = date ? `#/dictation/history/${date}` : "#/dictation/history";
    if (location.hash === (date ? `#/dictation/history/${date}` : "#/dictation/history")) {
      await renderDictationHistoryPage(date);
    }
    return;
  }
  if (event.target.id !== "settings-form") return;
  event.preventDefault();
  const form = new FormData(event.target);
  state.settings.theme = form.get("theme");
  state.settings.becDailyWords = normalizeDailyCount(form.get("becDailyWords"), currentBecOrderedWords().length);
  writeSettings(state.settings);
  applyTheme();
  applyFontScale();
  renderSettings();
});

document.addEventListener("click", async (event) => {
  if (state.speakWordSource && event.target.id === "speak-word-dialog") {
    state.speakWordSource = "";
    if (route()[0] === "story" && route()[1] === "north-harbour") {
      closeReaderWordDialog();
      return;
    }
    if (route()[0] === "dictation" && route()[2] === "speak") {
      await renderDictation(route()[1], false, "speak");
      return;
    }
    await renderSpeak(route()[1]);
    return;
  }
  if (state.speakCalendarOpen && event.target.id === "speak-calendar-dialog") {
    state.speakCalendarOpen = false;
    await renderSpeak(route()[1]);
    return;
  }
  if (state.dictationCalendarOpen && event.target.id === "dictation-calendar-dialog") {
    state.dictationCalendarOpen = false;
    keepDictationAudio();
    await renderDictation(route()[1], route()[2] === "result", currentDialogueRoute().tab);
    return;
  }
  if (state.dictationHistoryCalendarOpen && event.target.id === "history-calendar-dialog") {
    state.dictationHistoryCalendarOpen = false;
    await renderDictationHistoryPage(route()[2] || "");
    return;
  }
  if (state.addWordsCalendarOpen && event.target.id === "add-date-calendar-dialog") {
    state.addWordsCalendarOpen = false;
    await renderAddWords("", currentAddWordsDraft());
    return;
  }
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const action = control.dataset.action;

  if (action === "write-begin" || action === "write-start") {
    await handleWriteEnter();
    return;
  }
  if (action === "write-relisten") {
    const session = state.writeSession;
    const pack = currentBecPack(session?.dialogueId);
    if (!session || !pack) return;
    stopDictationPlayback();
    state.writeSession = retreatWriteLine(session, pack);
    await renderWrite(pack);
    replayWrite();
    return;
  }
  if (action === "write-next-line") {
    const session = state.writeSession;
    const pack = currentBecPack(session?.dialogueId);
    if (!session || !pack) return;
    stopDictationPlayback();
    state.writeSession = advanceWriteReviewLine(session, pack);
    await renderWrite(pack);
    replayWrite();
    return;
  }
  if (action === "write-replay") {
    const session = state.writeSession;
    if (!session) return;
    if (session.playing) {
      stopDictationPlayback();
      session.playing = false;
      control.textContent = "Play";
    } else {
      replayWrite();
      control.textContent = "Pause";
    }
    return;
  }
  if (action === "write-chip") {
    const session = state.writeSession;
    const pack = currentBecPack(session?.dialogueId);
    if (!session || !pack || session.phase !== "unscramble") return;
    session.unscramble = chooseWriteUnscramble(session.unscramble, control.dataset.word || "");
    if (session.unscramble.complete) session.phase = "review";
    await renderWrite(pack);
    return;
  }
  if (action === "write-skip-unscramble") {
    const session = state.writeSession;
    const pack = currentBecPack(session?.dialogueId);
    if (!session || !pack || session.phase !== "unscramble") return;
    state.writeSession = skipWriteUnscramble(session);
    await renderWrite(pack);
    return;
  }
  if (action === "write-retry-line") {
    const session = state.writeSession;
    const pack = currentBecPack(session?.dialogueId);
    if (!session || !pack) return;
    state.writeSession = startWriteTyping({ ...session, phase: "listen" }, pack);
    await renderWrite(pack);
    return;
  }
  if (action === "write-next") {
    await handleWriteEnter();
    return;
  }
  if (action === "write-pick-word") {
    const session = state.writeSession;
    const pack = currentBecPack(session?.dialogueId);
    if (!session || !pack || session.phase !== "review") return;
    const word = control.dataset.word || "";
    const selected = new Set(session.selectedWords || []);
    if (selected.has(word)) selected.delete(word);
    else selected.add(word);
    session.selectedWords = [...selected];
    await renderWrite(pack);
    return;
  }
  if (action === "write-confirm-words") {
    await confirmWriteWords();
    return;
  }
  if (action === "write-skip-words") {
    const session = state.writeSession;
    const pack = currentBecPack(session?.dialogueId);
    if (!session || !pack || session.phase !== "review") return;
    state.writeSession = skipWriteReview(session, pack, state.bec.words);
    await renderWrite(pack);
    return;
  }
  if (action === "write-cloze") {
    const session = state.writeSession;
    const pack = currentBecPack(session?.dialogueId);
    if (!session || !pack) return;
    session.answers = { ...session.answers, [control.dataset.index]: control.dataset.option || "" };
    await renderWrite(pack);
    return;
  }
  if (action === "write-cloze-submit") {
    const session = state.writeSession;
    const pack = currentBecPack(session?.dialogueId);
    if (!session || !pack || !session.cloze) return;
    const answers = session.cloze.map((_, index) => session.answers?.[index] || "");
    const scored = scoreWriteCloze(session.cloze, answers);
    if (scored.wrongIndexes.length && !session.retry) {
      const first = scored.wrongIndexes[0];
      state.writeSession = {
        ...session,
        retry: true,
        index: 0,
        progressIndex: 0,
        lineIndexes: scored.wrongIndexes,
        phase: "listen",
        typing: createWriteTyping(pack.lines[first]?.text || ""),
        unscramble: null,
        cloze: null,
        answers: {},
        skipAutoPlay: false,
      };
    } else {
      session.phase = "done";
      session.result = {
        correctCount: scored.correctCount,
        totalCount: session.cloze.length,
        retried: Boolean(session.retry),
      };
      await markWriteCompleted(pack.id);
      if (session.review && !session.reviewApplied) {
        await saveWriteReviewResult(pack.id, scored.correctCount === session.cloze.length);
        session.reviewApplied = true;
      }
    }
    await renderWrite(pack);
    return;
  }
  if (action === "write-again") {
    const pack = currentBecPack(currentDialogueRoute().id);
    if (!pack) return;
    stopDictationPlayback();
    state.writeSession = { ...createWriteSession(pack), review: Boolean(state.writeSession?.review) };
    await renderWrite(pack);
    return;
  }
  if (action === "dismiss-notice") {
    localStorage.setItem("english-practice-notice", "dismissed");
    render();
    return;
  }
  if (action === "retry") {
    state.words = [];
    state.publishedWords = [];
    render();
    return;
  }
  if (action === "font-smaller" || action === "font-larger") {
    state.settings.fontScale = adjustFontScale(state.settings.fontScale, action === "font-larger" ? 1 : -1);
    writeSettings(state.settings);
    applyFontScale();
    await renderSettings();
    return;
  }
  if (action === "open-level") {
    state.levelDialogOpen = true;
    await renderVocabularyHome();
    return;
  }
  if (action === "close-level") {
    state.levelDialogOpen = false;
    await renderVocabularyHome();
    return;
  }
  if (action === "choose-level") {
    state.settings.level = control.dataset.level;
    writeSettings(state.settings);
    const vocab = await getVocabState();
    vocab.level = control.dataset.level;
    vocab.index = 0;
    await writeStore("vocabulary", vocab);
    state.levelDialogOpen = false;
    await renderVocabularyHome();
    return;
  }
  if (action === "continue-practice") {
    state.practicePool = "all";
    location.hash = "#/review/continue";
    return;
  }
  if (action === "start-phrase-practice") {
    state.practicePool = "phrases";
    state.phraseIndex = 0;
    location.hash = "#/review/phrases/practice";
    return;
  }
  if (action === "start-recall") {
    state.recallScope = control.dataset.scope || "all";
    state.recallQueue = [];
    state.recallIndex = 0;
    if (state.recallScope === "plan") location.hash = "#/review/recall";
    else if (state.recallScope === "phrases") location.hash = "#/review/phrases/recall";
    else if (state.recallScope === "marked") location.hash = "#/story/recall";
    else location.hash = "#/review/recall-all";
    return;
  }
  if (action === "choose-meaning") {
    if (state.meaningChecked) return;
    const question = currentMeaningQuestion();
    state.meaningSelected = control.dataset.option;
    const options = document.querySelector("#meaning-options");
    if (options && question) options.innerHTML = question.options.map((option) => renderMeaningOption(question, option)).join("");
    const checkButton = document.querySelector("#quiz-actions [data-action='check-meaning']");
    if (state.settings.autoCheck) {
      await checkMeaning(false);
    } else if (checkButton) {
      checkButton.disabled = false;
    }
    return;
  }
  if (action === "check-meaning") {
    await checkMeaning(false);
    return;
  }
  if (action === "meaning-unsure") {
    await checkMeaning(true);
    return;
  }
  if (action === "toggle-history-calendar") {
    state.dictationHistoryCalendarOpen = !state.dictationHistoryCalendarOpen;
    if (state.dictationHistoryCalendarOpen) {
      state.dictationHistoryCalendarMonth = monthKey(state.dictationHistoryDate || todayKey());
    }
    await renderDictationHistoryPage(route()[2] || "");
    return;
  }
  if (action === "close-history-calendar") {
    state.dictationHistoryCalendarOpen = false;
    await renderDictationHistoryPage(route()[2] || "");
    return;
  }
  if (action === "history-month") {
    const next = shiftMonth(state.dictationHistoryCalendarMonth || monthKey(state.dictationHistoryDate || todayKey()), Number(control.dataset.delta));
    state.dictationHistoryCalendarMonth = next;
    await renderDictationHistoryPage(route()[2] || "");
    return;
  }
  if (action === "history-date") {
    const dateKey = control.dataset.date || "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
    state.dictationHistoryCalendarOpen = false;
    state.dictationHistoryCalendarMonth = monthKey(dateKey);
    state.dictationHistoryDate = dateKey;
    if (location.hash === `#/dictation/history/${dateKey}`) await renderDictationHistoryPage(dateKey);
    else location.hash = `#/dictation/history/${dateKey}`;
    return;
  }
  if (action === "toggle-add-date-calendar") {
    const draft = currentAddWordsDraft();
    state.addWordsCalendarOpen = !state.addWordsCalendarOpen;
    if (state.addWordsCalendarOpen) state.addWordsCalendarMonth = monthKey(draft.date || todayKey());
    await renderAddWords("", draft);
    return;
  }
  if (action === "close-add-date-calendar") {
    state.addWordsCalendarOpen = false;
    await renderAddWords("", currentAddWordsDraft());
    return;
  }
  if (action === "add-date-month") {
    state.addWordsCalendarMonth = shiftMonth(state.addWordsCalendarMonth || monthKey(currentAddWordsDraft().date || todayKey()), Number(control.dataset.delta));
    await renderAddWords("", currentAddWordsDraft());
    return;
  }
  if (action === "add-date") {
    const dateKey = control.dataset.date || "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
    const draft = currentAddWordsDraft();
    state.addWordsCalendarOpen = false;
    state.addWordsCalendarMonth = monthKey(dateKey);
    await renderAddWords("", { ...draft, date: dateKey });
    return;
  }
  if (action === "toggle-dictation-calendar") {
    state.dictationCalendarOpen = !state.dictationCalendarOpen;
    if (state.dictationCalendarOpen) {
      state.dictationCalendarMonth = monthKey(selectedDictationDate(route()[1]));
    }
    keepDictationAudio();
    await renderDictation(route()[1], route()[2] === "result", currentDialogueRoute().tab);
    return;
  }
  if (action === "close-dictation-calendar") {
    state.dictationCalendarOpen = false;
    keepDictationAudio();
    await renderDictation(route()[1], route()[2] === "result", currentDialogueRoute().tab);
    return;
  }
  if (action === "dictation-month") {
    const dates = dictationDateList();
    const months = [...new Set(dates.map(monthKey))].sort();
    const next = shiftMonth(state.dictationCalendarMonth || monthKey(selectedDictationDate(route()[1])), Number(control.dataset.delta));
    if (months.length && next >= months[0] && next <= months.at(-1)) {
      state.dictationCalendarMonth = next;
      keepDictationAudio();
      await renderDictation(route()[1], route()[2] === "result", currentDialogueRoute().tab);
    }
    return;
  }
  if (action === "dictation-date") {
    const dateKey = control.dataset.date || "";
    if (!dictationDateList().includes(dateKey)) return;
    state.dictationCalendarOpen = false;
    state.dictationCalendarMonth = monthKey(dateKey);
    stopDictationPlayback();
    state.dictationSession = newDictationSession(dateKey);
    if (location.hash === `#/dictation/${dateKey}`) await renderDictation(dateKey);
    else location.hash = `#/dictation/${dateKey}`;
    return;
  }
  if (action === "dictation-toggle") {
    const session = state.dictationSession;
    if (!session) return;
    if (session.playing) {
      state.dictationPlayer.pause();
      session.playing = false;
    } else {
      if (session.loopRemaining === 0) session.loopRemaining = startDictationLoop(session.loopCount);
      state.dictationPlayer.play().then(() => {
        session.playing = true;
      }).catch(() => {
        session.playing = false;
        control.textContent = "Play";
        control.setAttribute("aria-label", "Play");
      });
      session.playing = true;
    }
    control.textContent = session.playing ? "Pause" : "Play";
    control.setAttribute("aria-label", session.playing ? "Pause" : "Play");
    return;
  }
  if (action === "dictation-prev") {
    const session = state.dictationSession;
    if (!session || session.index <= 0) return;
    stopDictationPlayback();
    session.skipAutoPlay = false;
    session.index -= 1;
    session.input = "";
    session.showValidation = false;
    session.validation = [];
    session.correct = false;
    session.skipped = false;
    session.clickedHints = new Set();
    session.loopRemaining = startDictationLoop(session.loopCount);
    session.currentTime = 0;
    session.duration = 0;
    await renderDictation(session.date, false, "dictation");
    return;
  }
  if (action === "dictation-next-line") {
    const session = state.dictationSession;
    const pack = currentBecPack(session?.date);
    if (!session || !pack || session.index >= pack.lines.length - 1) return;
    stopDictationPlayback();
    session.skipAutoPlay = false;
    session.index += 1;
    session.input = "";
    session.showValidation = false;
    session.validation = [];
    session.correct = false;
    session.skipped = false;
    session.clickedHints = new Set();
    session.loopRemaining = startDictationLoop(session.loopCount);
    session.currentTime = 0;
    session.duration = 0;
    await renderDictation(session.date, false, "dictation");
    return;
  }
  if (action === "dictation-hint") {
    const session = state.dictationSession;
    if (!session) return;
    const hint = control.dataset.hint || "";
    session.clickedHints = new Set([...session.clickedHints, cleanText(hint)]);
    const input = document.querySelector("#dictation-input");
    const current = input ? input.value : session.input;
    session.input = `${current.trim()}${current.trim() ? " " : ""}${hint}`.trim();
    session.skipAutoPlay = true;
    await renderDictation(session.date, false, "dictation");
    return;
  }
  if (action === "dictation-skip") {
    const session = state.dictationSession;
    const line = currentDictationLine();
    if (!session || !line) return;
    stopDictationPlayback();
    session.skipped = true;
    session.correct = true;
    session.showValidation = true;
    session.skipAutoPlay = true;
    session.validation = line.text.trim().split(/\s+/).map((word) => ({ text: word, status: "correct", errorIndex: -1 }));
    session.results = session.results.filter((item) => item.index !== session.index);
    session.results.push({ index: session.index, userInput: "SKIPPED", correct: false, skipped: true });
    await renderDictation(session.date, false, "dictation");
    return;
  }
  if (action === "dictation-enter") {
    await handleDictationEnter();
    return;
  }
  if (action === "dictation-expand") {
    const session = state.dictationSession;
    if (!session?.attempt) return;
    const index = Number(control.dataset.index);
    session.attempt.expanded = session.attempt.expanded === index ? null : index;
    await renderDictation(session.date, true);
    return;
  }
  if (action === "dictation-retry") {
    const dialogueId = currentDialogueRoute().id;
    stopDictationPlayback();
    state.dictationSession = newDictationSession(dialogueId, true);
    if (location.hash === `#/dictation/${dialogueId}/dictation`) await renderDictation(dialogueId, false, "dictation");
    else location.hash = `#/dictation/${dialogueId}/dictation`;
    return;
  }
  if (action === "toggle-speak-calendar") {
    state.speakWordSource = "";
    state.speakCalendarOpen = !state.speakCalendarOpen;
    if (state.speakCalendarOpen) {
      state.speakCalendarMonth = monthKey(selectedSpeakDate(route()[1]));
    }
    await renderSpeak(route()[1]);
    return;
  }
  if (action === "close-speak-calendar") {
    state.speakCalendarOpen = false;
    await renderSpeak(route()[1]);
    return;
  }
  if (action === "speak-month") {
    const dates = speakingDateList();
    const months = [...new Set(dates.map(monthKey))].sort();
    const next = shiftMonth(state.speakCalendarMonth || monthKey(selectedSpeakDate(route()[1])), Number(control.dataset.delta));
    if (months.length && next >= months[0] && next <= months.at(-1)) {
      state.speakCalendarMonth = next;
      await renderSpeak(route()[1]);
    }
    return;
  }
  if (action === "speak-date") {
    const dateKey = control.dataset.date || "";
    if (!isSpeakDateAvailable(dateKey, speakingDateList())) return;
    state.speakWordSource = "";
    state.speakCalendarOpen = false;
    state.speakCalendarMonth = monthKey(dateKey);
    if (location.hash === `#/speak/${dateKey}`) await renderSpeak(dateKey);
    else location.hash = `#/speak/${dateKey}`;
    return;
  }
  if (action === "toggle-speak-learned") {
    const dateKey = selectedSpeakDate(route()[1]);
    if (!dateKey) return;
    state.speakLearnedDates = toggleLearnedDate(state.speakLearnedDates, dateKey);
    await writeStore("speak-learned", { dates: state.speakLearnedDates });
    await renderSpeak(route()[1]);
    return;
  }
  if (action === "speak-word") {
    state.speakWordSource = control.dataset.source || "";
    if (route()[0] === "story" && route()[1] === "north-harbour") {
      showReaderWordDialog();
      return;
    }
    const current = currentDialogueRoute();
    await renderDictation(current.id, false, "speak");
    return;
  }
  if (action === "close-speak-word") {
    state.speakWordSource = "";
    if (route()[0] === "story" && route()[1] === "north-harbour") {
      closeReaderWordDialog();
      return;
    }
    const current = currentDialogueRoute();
    await renderDictation(current.id, false, "speak");
    return;
  }
  if (action === "play-word") {
    const word =
      state.words.find((item) => item.id === control.dataset.id) ||
      state.readerWords.find((item) => item.id === control.dataset.id) ||
      state.bec.words.find((item) => item.id === control.dataset.id);
    if (word) {
      playClip(audioUrl("word", word.id), word.word);
    }
    return;
  }
  if (action === "play-example") {
    const becWord = state.bec.words.find((item) => item.id === control.dataset.id);
    const onBecSpeak = route()[0] === "dictation" && route()[2] === "speak";
    const onBecVocab = route()[0] === "vocabulary" && route()[1] === "bec";
    const word = onBecSpeak || onBecVocab
      ? becWord
      : state.words.find((item) => item.id === control.dataset.id) ||
        state.readerWords.find((item) => item.id === control.dataset.id) ||
        becWord;
    if (word) playClip(audioUrl("example", word.id, word === becWord ? "bec" : ""), word.example);
    return;
  }
  if (action === "play-dialogue-line") {
    const pack = currentBecPack(currentDialogueRoute().id);
    const line = pack?.lines.find((item) => item.index === Number(control.dataset.index));
    if (!pack || !line) return;
    stopSpeakSequence();
    playClip(currentDictationAudio(pack, line.index - 1), line.text);
    return;
  }
  if (action === "play-dialogue") {
    const pack = currentBecPack(currentDialogueRoute().id);
    if (!pack) return;
    await playDialogueSequence(pack, false);
    return;
  }
  if (action === "toggle-dialogue-loop") {
    const pack = currentBecPack(currentDialogueRoute().id);
    if (!pack) return;
    if (state.speakLoopDialogue && state.speakLoopDialogueId === pack.id) {
      stopSpeakSequence();
    } else {
      await playDialogueSequence(pack, true);
    }
    await renderDictation(pack.id, false, "speak");
    return;
  }
  if (action === "play-dialogue-words") {
    const pack = currentBecPack(currentDialogueRoute().id);
    if (!pack) return;
    await playWordSequence(pack, false);
    return;
  }
  if (action === "toggle-word-loop") {
    const pack = currentBecPack(currentDialogueRoute().id);
    if (!pack) return;
    if (state.speakLoopWords && state.speakLoopDialogueId === pack.id) {
      stopSpeakSequence();
    } else {
      await playWordSequence(pack, true);
    }
    await renderDictation(pack.id, false, "speak");
    return;
  }
  if (action === "play-meaning") {
    const question = currentMeaningQuestion();
    const word = question && wordById(question.wordId);
    if (word) playClip(audioUrl("word", word.id), word.word);
    return;
  }
  if (action === "next-meaning") {
    state.meaningIndex += 1;
    await writeStore("meaning", { index: state.meaningIndex });
    await renderMeaning();
    return;
  }
  if (action === "recall-unsure") {
    await finishRecall(true);
    return;
  }
  if (action === "play-recall") {
    const word = wordById(state.recallQueue[state.recallIndex]);
    if (word) playClip(audioUrl("word", word.id), word.word);
    return;
  }
  if (action === "next-recall") {
    state.recallIndex += 1;
    if (state.recallIndex >= state.recallQueue.length) {
      location.hash = recallBackHref();
      return;
    }
    await renderRecall();
    return;
  }
  if (action === "toggle-mark") {
    const id = control.dataset.wordId;
    const marked = new Set(await readMarkedIds());
    if (marked.has(id)) marked.delete(id);
    else marked.add(id);
    await writeMarkedIds([...marked]);
    document.querySelectorAll(".story-word").forEach((button) => {
      button.classList.toggle("marked", marked.has(button.dataset.wordId));
    });
    const panel = document.querySelector("#marked-panel");
    if (panel) panel.outerHTML = renderMarkedPanel();
    return;
  }
  if (action === "start-review") {
    location.hash = "#/review/practice";
    return;
  }
  if (action === "start-plan") {
    const plan = buildDailyPlan(currentGroups(), todayKey());
    const slots = control.dataset.slot === "all" ? plan.slots : plan.slots.filter((slot) => slot.id === control.dataset.slot);
    const queue = slots.flatMap((slot) => slotQuestions(slot).map((question) => question.id));
    if (!queue.length) return;
    state.planQueue = queue;
    state.planIndex = 0;
    state.planTitle = control.dataset.slot === "all" ? "Today's review" : slots[0]?.label || "Review";
    location.hash = "#/review/plan";
    return;
  }
  if (action === "jump-story") {
    document.getElementById(control.dataset.target)?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (action === "choose-option") {
    if (state.quizChecked) return;
    const { question } = await activeQuestion();
    state.selectedOption = control.dataset.option;
    refreshChoices(question);
    const word = wordByText(state.selectedOption);
    if (word && state.settings.autoPlay) playClip(audioUrl("word", word.id), word.word);
    const checkButton = document.querySelector("#quiz-actions [data-action='check-quiz']");
    if (state.settings.autoCheck) {
      await checkQuiz(false);
    } else if (checkButton) {
      checkButton.disabled = false;
    }
    return;
  }
  if (action === "check-quiz") {
    await checkQuiz(false);
    return;
  }
  if (action === "not-sure") {
    await checkQuiz(true);
    return;
  }
  if (action === "play-option") {
    const word = wordByText(control.dataset.option);
    if (word) playClip(audioUrl("word", word.id), word.word);
    else speakFallback(control.dataset.option);
    return;
  }
  if (action === "play-sentence") {
    const { question } = await activeQuestion();
    const word = wordByText(question.answer);
    if (word) playClip(audioUrl("example", word.id), question.stem.replace("______", question.answer));
    return;
  }
  if (action === "toggle-definition") {
    const { question } = await activeQuestion();
    const option = control.dataset.option;
    state.expanded[option] = !state.expanded[option];
    refreshChoices(question);
    return;
  }
  if (action === "review-later") {
    const { vocab, question } = await activeQuestion();
    vocab.reviewSchedule = control.checked
      ? addMissedQuestion(vocab.reviewSchedule, question.id)
      : removeQuestion(vocab.reviewSchedule, question.id);
    await writeStore("vocabulary", syncReviewIds(vocab));
    return;
  }
  if (action === "next-question") {
    if (state.quizMode === "plan") {
      state.planIndex += 1;
      if (state.planIndex >= state.planQueue.length) {
        location.hash = "#/review";
        return;
      }
      await renderPractice("plan");
      return;
    }
    const vocab = await getVocabState();
    if (state.quizMode === "review") vocab.reviewIndex = 0;
    else if (state.practicePool === "phrases") state.phraseIndex = (state.phraseIndex || 0) + 1;
    else vocab.index = (vocab.index || 0) + 1;
    await writeStore("vocabulary", vocab);
    await renderPractice(state.quizMode);
    return;
  }
  if (action === "bec-learn-begin") {
    state.becLearnStarted = true;
    await renderBecLearn();
    return;
  }
  if (action === "bec-learn-back") {
    state.becLearnStarted = false;
    await renderBecLearn();
    return;
  }
  if (action === "bec-learn-mark") {
    const ordered = currentBecOrderedWords();
    const dailyCount = currentBecDailyCount();
    const dateKey = todayKey();
    let progress = ensureTodayLearnProgress(ordered, await readBecVocabProgress(), dailyCount, dateKey);
    const learn = todayLearnState(ordered, progress, dailyCount, dateKey);
    const wordId = control.dataset.id || learn.word?.id;
    progress = applyWordMark(learn.progress, wordId, control.dataset.mark);
    progress = advanceLearnCard(progress, wordId);
    await writeBecVocabProgress(progress);
    await renderBecLearn();
    return;
  }
  if (action === "bec-learn-prev" || action === "bec-learn-next") {
    const ordered = currentBecOrderedWords();
    const dailyCount = currentBecDailyCount();
    const dateKey = todayKey();
    let progress = ensureTodayLearnProgress(ordered, await readBecVocabProgress(), dailyCount, dateKey);
    progress = moveLearnCard(progress, action === "bec-learn-next" ? 1 : -1);
    await writeBecVocabProgress(progress);
    await renderBecLearn();
    return;
  }
  if (action === "bec-word-mark") {
    const progress = applyWordMark(await readBecVocabProgress(), control.dataset.id, control.dataset.mark);
    await writeBecVocabProgress(progress);
    const sheet = route()[3] || "total";
    await renderBecWords(sheet);
    return;
  }
  if (action === "export-cache") {
    await exportPracticeCache();
    return;
  }
  if (action === "import-cache") {
    document.querySelector("#cache-import-file")?.click();
    return;
  }
  if (action === "clear-progress") {
    if (!confirm("Clear local progress on this browser?")) return;
    const lexicon = (await readStore("lexicon", null)) || { words: state.localWords, groups: state.localGroups };
    await clearStore();
    await writeStore("lexicon", lexicon);
    render();
    return;
  }
  if (action === "clear-cache") {
    if (!confirm("Clear cached vocabulary and audio on this browser?")) return;
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.includes("content") || key.includes("audio")).map((key) => caches.delete(key)));
    navigator.serviceWorker?.controller?.postMessage("clear-caches");
  }
});

window.addEventListener("hashchange", render);
window.addEventListener("load", async () => {
  applyTheme();
  applyFontScale();
  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("./sw.js");
    } catch {
      // Practice still works without offline cache.
    }
  }
  if (!location.hash) location.hash = "#/dictation";
  else render();
});
