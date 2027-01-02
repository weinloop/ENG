import { visibleWordList } from "./bec-vocab.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function becTabs(active) {
  return `
    <div class="dialogue-tabs" role="tablist" aria-label="Learn Words">
      <a class="dialogue-tab${active === "learn" ? " is-on" : ""}" role="tab" aria-selected="${active === "learn"}" href="#/vocabulary/bec">Learn</a>
      <a class="dialogue-tab${active === "words" ? " is-on" : ""}" role="tab" aria-selected="${active === "words"}" href="#/vocabulary/bec/words">Words</a>
    </div>
  `;
}

function wordSheets(active) {
  return `
    <div class="dialogue-tabs" role="tablist" aria-label="Word sheets">
      <a class="dialogue-tab${active === "total" ? " is-on" : ""}" role="tab" aria-selected="${active === "total"}" href="#/vocabulary/bec/words">Total</a>
      <a class="dialogue-tab${active === "hard" ? " is-on" : ""}" role="tab" aria-selected="${active === "hard"}" href="#/vocabulary/bec/words/hard">Hard</a>
      <a class="dialogue-tab${active === "simple" ? " is-on" : ""}" role="tab" aria-selected="${active === "simple"}" href="#/vocabulary/bec/words/simple">Simple</a>
    </div>
  `;
}

function markButtons(wordId, mark, action) {
  return `
    <div class="actions vocab-mark-actions">
      <button type="button" class="${mark === "hard" ? "" : "secondary"}" data-action="${action}" data-id="${escapeHtml(wordId)}" data-mark="hard">Hard</button>
      <button type="button" class="${mark === "simple" ? "" : "secondary"}" data-action="${action}" data-id="${escapeHtml(wordId)}" data-mark="simple">Simple</button>
    </div>
  `;
}

function relatedLine(label, items) {
  const list = visibleWordList(items);
  if (!list.length) return "";
  return `
    <div class="bec-related">
      <strong>${label}</strong>
      <ul class="bec-related-list">
        ${list.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>
  `;
}

export function renderVocabularyHub({ becCount = 0, ieltsCount = 0 } = {}) {
  return `
    <h1 class="page-title">Vocabulary</h1>
    <p class="lede">Choose a word list.</p>
    <div class="theme-grid">
      <a class="card theme-card" href="#/vocabulary/bec">
        <strong>BEC</strong>
        <span class="theme-count">${becCount} words</span>
      </a>
      <a class="card theme-card" href="#/vocabulary/ielts">
        <strong>IELTS</strong>
        <span class="theme-count">${ieltsCount} words</span>
      </a>
    </div>
  `;
}

export function renderIeltsVocabularyPage() {
  return `
    <p class="back-row"><a href="#/vocabulary">Back to Vocabulary</a></p>
    <h1 class="page-title">IELTS</h1>
    <section class="card vocab-start">
      <p>Coming later.</p>
    </section>
  `;
}

function renderBecLearnCard({
  word,
  theme,
  index,
  total,
  speakerIcon,
}) {
  return `
    <article class="card bec-learn-card">
      <p class="kicker">${escapeHtml(theme)} · ${index + 1} / ${total}</p>
      <div class="bec-learn-word">
        <h2>${escapeHtml(word.word)}</h2>
        <button type="button" class="icon-btn" data-action="play-word" data-id="${escapeHtml(word.id)}" aria-label="Play ${escapeHtml(word.word)}">${speakerIcon}</button>
      </div>
      ${word.phonetic ? `<p class="bec-phonetic">${escapeHtml(word.phonetic)}</p>` : ""}
      <p class="bec-learn-definition">${escapeHtml(word.definitionDetail || word.definition || "")}</p>
      ${relatedLine("Synonyms", word.synonyms)}
      ${relatedLine("Antonyms", word.antonyms)}
      <p class="bec-learn-example">
        <span>${escapeHtml(word.example || "")}</span>
        <button type="button" class="icon-btn" data-action="play-example" data-id="${escapeHtml(word.id)}" aria-label="Play example">${speakerIcon}</button>
      </p>
    </article>
  `;
}

function renderBecLearnActions({ word, index, total, mark }) {
  return `
    <div class="bec-learn-actions">
      ${markButtons(word.id, mark, "bec-learn-mark")}
      <div class="bec-learn-arrows">
        <button type="button" class="bec-learn-arrow" data-action="bec-learn-prev" aria-label="Previous"${index > 0 ? "" : " disabled"}>←</button>
        <button type="button" class="bec-learn-arrow" data-action="bec-learn-next" aria-label="Next"${index + 1 < total ? "" : " disabled"}>→</button>
      </div>
    </div>
  `;
}

export function renderBecLearnPage({
  word = null,
  theme = "",
  index = 0,
  total = 0,
  doneToday = 0,
  dailyCount = 20,
  remainingTotal = 0,
  daysLeft = 0,
  mark = "",
  complete = false,
  speakerIcon = "",
  started = false,
} = {}) {
  const done = complete || !word;
  if (done) {
    return `
      <p class="back-row"><a href="#/vocabulary">Back to Vocabulary</a></p>
      <h1 class="page-title">BEC</h1>
      ${becTabs("learn")}
      <p class="lede">${doneToday} of ${dailyCount} today · ${remainingTotal} words left</p>
      <section class="card vocab-start">
        <h2>${total ? "Today's words are done" : "No more new words"}</h2>
        <p>${doneToday} of ${dailyCount} words learned today. ${remainingTotal} words left · about ${daysLeft} day${daysLeft === 1 ? "" : "s"} at this pace.</p>
        <p><a href="#/vocabulary/bec/words">Open Words</a></p>
      </section>
    `;
  }

  if (started) {
    return `
      <section class="bec-learn-overlay" role="dialog" aria-modal="true" aria-label="Learn practice">
        <div class="bec-learn-stage">
          <div class="bec-learn-top">
            <button type="button" class="back-link" data-action="bec-learn-back" aria-label="Back">Back</button>
            <span>${doneToday} of ${dailyCount} today</span>
          </div>
          ${renderBecLearnCard({ word, theme, index, total, speakerIcon })}
          ${renderBecLearnActions({ word, index, total, mark })}
        </div>
      </section>
    `;
  }

  return `
    <p class="back-row"><a href="#/vocabulary">Back to Vocabulary</a></p>
    <h1 class="page-title">BEC</h1>
    ${becTabs("learn")}
    <section class="card vocab-start bec-learn-ready">
      <p class="lede">${doneToday} of ${dailyCount} today · ${remainingTotal} words left</p>
      <button type="button" class="write-start" data-action="bec-learn-begin">Start practice</button>
    </section>
  `;
}

export function renderBecWordsPage({ sheet = "total", words = [], marks = {}, speakerIcon = "" } = {}) {
  const title = sheet === "hard" ? "Hard" : sheet === "simple" ? "Simple" : "Total";
  const rows = words.length
    ? words
        .map((word) => {
          const mark = marks[word.id] || "";
          return `
            <article class="bec-word-row">
              <div>
                <div class="bec-learn-word">
                  <strong>${escapeHtml(word.word)}</strong>
                  <button type="button" class="icon-btn" data-action="play-word" data-id="${escapeHtml(word.id)}" aria-label="Play ${escapeHtml(word.word)}">${speakerIcon}</button>
                </div>
                ${word.phonetic ? `<p class="bec-phonetic">${escapeHtml(word.phonetic)}</p>` : ""}
                <p class="muted">${escapeHtml(word.definition || "")}</p>
              </div>
              ${markButtons(word.id, mark, "bec-word-mark")}
            </article>
          `;
        })
        .join("")
    : `<p class="muted">No ${title.toLowerCase()} words yet.</p>`;
  return `
    <p class="back-row"><a href="#/vocabulary">Back to Vocabulary</a></p>
    <h1 class="page-title">BEC</h1>
    ${becTabs("words")}
    ${wordSheets(sheet)}
    <p class="lede">${words.length} ${title.toLowerCase()} word${words.length === 1 ? "" : "s"}</p>
    <section class="card bec-word-list">${rows}</section>
  `;
}
