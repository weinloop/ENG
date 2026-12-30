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
import { dailyCounts, recordDailyResult } from "./daily.js";
import { adjustFontScale, normalizeFontScale } from "./font.js";
import { clearStore, readSettings, readStore, writeSettings, writeStore } from "./store.js";

const LEVELS = ["B2"];
const PRACTICE_LEVEL = "B2";

const state = {
  settings: readSettings(),
  words: [],
  vocabulary: { questions: [] },
  usedCache: false,
  player: new Audio(),
  selectedOption: "",
  quizChecked: false,
  quizMode: "practice",
  currentQuestionId: "",
  levelDialogOpen: false,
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
      (parts.length === 0 && (href === "#/" || href === "#/vocabulary")) ||
      (parts[0] && href === `#/${parts[0]}`) ||
      (parts.length === 0 && href === "#/vocabulary");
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

function audioUrl(kind, id) {
  const voice = state.settings.voice === "emma" ? "emma" : "andrew";
  if (kind === "word") return `./audio/${voice}/words/${id}.mp3`;
  return `./audio/${voice}/examples/${id}.mp3`;
}

function speakFallback(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  window.speechSynthesis.speak(utterance);
}

async function playClip(url, fallbackText) {
  state.player.pause();
  state.player.src = url;
  try {
    await state.player.play();
  } catch {
    speakFallback(fallbackText);
  }
}

function wordByText(text) {
  return state.words.find((item) => item.word.toLowerCase() === String(text).toLowerCase());
}

function questionsForLevel(level) {
  return state.vocabulary.questions.filter((item) => item.level === level);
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
          <button type="button" class="secondary" data-action="close-level">Close</button>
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
      </div>
    </div>
  `;
}

async function renderVocabularyHome() {
  const vocab = await getVocabState();
  const level = PRACTICE_LEVEL;
  const counts = levelCounts();
  main.innerHTML = `
    ${setNotice()}
    <h1 class="page-title">Learn English Vocabulary</h1>
    <section class="card vocab-start">
      <div class="level-banner">
        <div>
          <p class="kicker">Current level</p>
          <h2>Level ${escapeHtml(level)}</h2>
          <p class="muted">${counts[level] || 0} published question${counts[level] === 1 ? "" : "s"}</p>
        </div>
      </div>
      <button type="button" data-action="continue-practice">Continue</button>
      <p><a href="#/story">Read the B2 stories</a></p>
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
      </div>
      <p class="muted">Meanings are shown in English.</p>
    </section>
  `;
}

function currentQuestion(vocab) {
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
  return source[(vocab.index || 0) % source.length];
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
        <h1 class="page-title">${mode === "review" ? "Review" : `Level ${escapeHtml(vocab.level)}`}</h1>
        <p>${mode === "review" ? "No questions are due for review yet." : "No questions are published for this level yet."}</p>
        <p><a href="${mode === "review" ? "#/review" : "#/vocabulary"}">${mode === "review" ? "Back to review" : "Back to vocabulary settings"}</a></p>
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
        <a class="back-link" href="#/vocabulary" aria-label="Back to vocabulary settings">Back</a>
        <strong>Level ${escapeHtml(mode === "review" ? question.level : vocab.level)}</strong>
      </div>
      ${state.levelNotice ? `<p class="notice">${escapeHtml(state.levelNotice)}</p>` : ""}
      ${renderDailyStats(daily)}
      <div class="stem-row">
        <p class="stem" id="quiz-stem">${blankStem(filled)}</p>
      </div>
      <div class="choice-grid" id="choice-grid">
        ${question.options.map((option) => renderOption(question, option)).join("")}
      </div>
      <div class="actions" id="quiz-actions">
        <button type="button" class="secondary not-sure" data-action="not-sure">I'm not sure</button>
      </div>
      <div id="quiz-feedback" hidden></div>
    </section>
  `;
  state.levelNotice = "";
}

async function renderReviewHome() {
  const vocab = await getVocabState();
  await writeStore("vocabulary", vocab);
  const counts = reviewCounts(vocab.reviewSchedule);
  const upcoming = nextDueAt(vocab.reviewSchedule);
  main.innerHTML = `
    <h1 class="page-title">Review</h1>
    <section class="card vocab-start">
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
          ? '<button type="button" data-action="start-review">Continue</button>'
          : counts.total
            ? `<p class="muted">Next review in ${formatWait(upcoming)}.</p>`
            : '<p><a href="#/vocabulary">Start vocabulary practice</a></p>'
      }
    </section>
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
      <div class="actions">
        <button type="submit">Save settings</button>
        <button type="button" class="secondary" data-action="clear-progress">Clear local progress</button>
        <button type="button" class="secondary" data-action="clear-cache">Clear cached practice</button>
      </div>
    </form>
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
};

function renderStoryHome() {
  main.innerHTML = `
    <p class="kicker">Reading</p>
    <h1 class="page-title">B2 Stories</h1>
    <p class="lede">Three English short stories that use the current B2 vocabulary list.</p>
    <div class="card-grid">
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
  main.innerHTML = `
    <p class="kicker"><a href="#/story">Reading</a></p>
    <p class="lede">${escapeHtml(story.lede)}</p>
    ${storyHtml}
  `;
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
  const article = main.querySelector(".story");
  article?.insertBefore(toc, article.querySelector("h2"));
}

async function render() {
  applyTheme();
  applyFontScale();
  offlineBanner.hidden = !state.usedCache;
  const parts = route();
  try {
    if (parts[0] === "story" && parts[1]) {
      await renderStory(parts[1]);
      return;
    }
    if (parts[0] === "story") {
      renderStoryHome();
      return;
    }
    if (!state.words.length) {
      const [words, vocabulary] = await Promise.all([
        loadJson("./content/words.json"),
        loadJson("./content/vocabulary.json"),
      ]);
      state.words = words.words || [];
      state.vocabulary = vocabulary;
    }
    if (parts.length === 0 || (parts[0] === "vocabulary" && parts.length === 1)) await renderVocabularyHome();
    else if (parts[0] === "vocabulary" && parts[1] === "practice") await renderPractice("practice");
    else if (parts[0] === "review" && parts[1] === "practice") await renderPractice("review");
    else if (parts[0] === "review") await renderReviewHome();
    else if (parts[0] === "settings") await renderSettings();
    else await renderVocabularyHome();
  } catch (error) {
    renderError(error.message || "The page could not load.");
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

document.addEventListener("change", async (event) => {
  const setting = event.target.dataset.setting;
  if (!setting) return;
  let value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
  state.settings[setting] = value;
  writeSettings(state.settings);
  if (setting === "voice" || setting === "autoPlay" || setting === "autoCheck") {
    await renderVocabularyHome();
  }
});

document.addEventListener("submit", (event) => {
  if (event.target.id !== "settings-form") return;
  event.preventDefault();
  const form = new FormData(event.target);
  state.settings.theme = form.get("theme");
  writeSettings(state.settings);
  applyTheme();
  applyFontScale();
  renderSettings();
});

document.addEventListener("click", async (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const action = control.dataset.action;

  if (action === "dismiss-notice") {
    localStorage.setItem("english-practice-notice", "dismissed");
    render();
    return;
  }
  if (action === "retry") {
    state.words = [];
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
    location.hash = "#/vocabulary/practice";
    return;
  }
  if (action === "start-review") {
    location.hash = "#/review/practice";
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
    const actions = document.querySelector("#quiz-actions");
    if (state.settings.autoCheck) {
      await checkQuiz(false);
    } else if (actions) {
      actions.innerHTML = '<button type="button" data-action="check-quiz">Check</button>';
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
    const vocab = await getVocabState();
    if (state.quizMode === "review") vocab.reviewIndex = 0;
    else vocab.index = (vocab.index || 0) + 1;
    await writeStore("vocabulary", vocab);
    await renderPractice(state.quizMode);
    return;
  }
  if (action === "clear-progress") {
    if (!confirm("Clear local progress on this browser?")) return;
    await clearStore();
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
  if (!location.hash) location.hash = "#/vocabulary";
  else render();
});
