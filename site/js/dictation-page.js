import {
  SPEED_OPTIONS,
  dictationAudioUrl,
  extractProperNounHints,
  formatClock,
  formatCompletedAt,
  isMacPlatform,
  replayShortcutOptions,
  visibleDictationHints,
} from "./dictation.js";
import { becWordBySource, dialogueListLabel } from "./bec.js";
import { speakPassageHtml } from "./speak.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function speakerLabel(speaker) {
  return speaker === "emma" ? "Emma" : "Andrew";
}

export function renderDictationCalendar({ dates, dateKey, month, open, today, months, completedDates = [] }) {
  const completed = new Set(completedDates);
  const toggle = `
    <button type="button" class="secondary speak-calendar-toggle" data-action="toggle-dictation-calendar" aria-expanded="${open}" aria-haspopup="dialog">
      ${escapeHtml(dateKey || "Date")}
    </button>
    <a class="button secondary" href="#/speak/${escapeHtml(dateKey || "")}">Speak</a>
    <a class="button secondary" href="#/dictation/history">History</a>
  `;
  if (!open) return `<div class="speak-calendar-bar dictation-toolbar">${toggle}</div>`;
  const first = months[0] || "";
  const last = months.at(-1) || "";
  return `
    <div class="speak-calendar-bar dictation-toolbar">${toggle}</div>
    <div class="dialog-backdrop" id="dictation-calendar-dialog">
      <div class="dialog card speak-calendar-dialog" role="dialog" aria-modal="true" aria-labelledby="dictation-calendar-title">
        <section class="speak-calendar" aria-label="Dictation dates">
          <div class="speak-calendar-nav">
            <button type="button" class="secondary" data-action="dictation-month" data-delta="-1" ${month <= first ? "disabled" : ""}>Previous</button>
            <strong id="dictation-calendar-title">${escapeHtml(monthLabel(month))}</strong>
            <button type="button" class="secondary" data-action="dictation-month" data-delta="1" ${month >= last ? "disabled" : ""}>Next</button>
          </div>
          <div class="speak-calendar-weekdays" aria-hidden="true">
            ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => `<span>${day}</span>`).join("")}
          </div>
          <div class="speak-calendar-grid">
            ${calendarCells(month)
              .map((cell) => {
                if (!cell.date) return `<span class="speak-day empty"></span>`;
                const available = dates.includes(cell.date);
                const classes = [
                  "speak-day",
                  available ? "" : "unavailable",
                  cell.date === dateKey ? "selected" : "",
                  completed.has(cell.date) ? "learned" : "",
                  cell.date === today ? "today" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                if (!available) {
                  return `<button type="button" class="${classes}" disabled aria-label="${escapeHtml(cell.date)} unavailable">${cell.day}</button>`;
                }
                return `<button type="button" class="${classes}" data-action="dictation-date" data-date="${escapeHtml(cell.date)}" aria-pressed="${cell.date === dateKey}" aria-label="${escapeHtml(cell.date)}${completed.has(cell.date) ? ", completed" : ""}">${cell.day}</button>`;
              })
              .join("")}
          </div>
        </section>
        <div class="actions dialog-actions">
          <button type="button" class="secondary" data-action="close-dictation-calendar">Close</button>
        </div>
      </div>
    </div>
  `;
}

function monthLabel(month) {
  const [year, mon] = String(month || "").split("-").map(Number);
  if (!year || !mon) return "";
  return new Date(Date.UTC(year, mon - 1, 1)).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function renderEnglishDatePicker({
  name,
  dateKey = "",
  month = "",
  open = false,
  months = [],
  today = "",
  emptyLabel = "Choose date",
  toggleAction,
  closeAction,
  monthAction,
  dateAction,
  dialogId,
  titleId,
  allowAnyDate = true,
  selectableDates = [],
}) {
  const shownMonth = month || (dateKey ? dateKey.slice(0, 7) : today.slice(0, 7));
  const first = months[0] || "";
  const last = months.at(-1) || "";
  const selected = new Set(selectableDates);
  const toggle = `
    <button type="button" class="secondary speak-calendar-toggle" data-action="${escapeHtml(toggleAction)}" aria-expanded="${open}" aria-haspopup="dialog">
      ${escapeHtml(dateKey || emptyLabel)}
    </button>
    <input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(dateKey)}" />
  `;
  if (!open) return `<div class="speak-calendar-bar">${toggle}</div>`;
  return `
    <div class="speak-calendar-bar">${toggle}</div>
    <div class="dialog-backdrop" id="${escapeHtml(dialogId)}">
      <div class="dialog card speak-calendar-dialog" role="dialog" aria-modal="true" aria-labelledby="${escapeHtml(titleId)}">
        <section class="speak-calendar" aria-label="English calendar">
          <div class="speak-calendar-nav">
            <button type="button" class="secondary" data-action="${escapeHtml(monthAction)}" data-delta="-1" ${first && shownMonth <= first ? "disabled" : ""}>Previous</button>
            <strong id="${escapeHtml(titleId)}">${escapeHtml(monthLabel(shownMonth))}</strong>
            <button type="button" class="secondary" data-action="${escapeHtml(monthAction)}" data-delta="1" ${last && shownMonth >= last ? "disabled" : ""}>Next</button>
          </div>
          <div class="speak-calendar-weekdays" aria-hidden="true">
            ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => `<span>${day}</span>`).join("")}
          </div>
          <div class="speak-calendar-grid">
            ${calendarCells(shownMonth)
              .map((cell) => {
                if (!cell.date) return `<span class="speak-day empty"></span>`;
                const available = allowAnyDate || selected.has(cell.date);
                const classes = [
                  "speak-day",
                  available ? "" : "unavailable",
                  cell.date === dateKey ? "selected" : "",
                  cell.date === today ? "today" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                if (!available) {
                  return `<button type="button" class="${classes}" disabled aria-label="${escapeHtml(cell.date)} unavailable">${cell.day}</button>`;
                }
                return `<button type="button" class="${classes}" data-action="${escapeHtml(dateAction)}" data-date="${escapeHtml(cell.date)}" aria-pressed="${cell.date === dateKey}" aria-label="${escapeHtml(cell.date)}">${cell.day}</button>`;
              })
              .join("")}
          </div>
        </section>
        <div class="actions dialog-actions">
          <button type="button" class="secondary" data-action="${escapeHtml(closeAction)}">Close</button>
        </div>
      </div>
    </div>
  `;
}

function calendarCells(month) {
  const [year, mon] = String(month || "").split("-").map(Number);
  if (!year || !mon) return [];
  const first = new Date(Date.UTC(year, mon - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const cells = [];
  for (let index = 0; index < first.getUTCDay(); index += 1) cells.push({ date: "", day: "" });
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      date: `${year}-${String(mon).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      day,
    });
  }
  return cells;
}

function renderValidation(session) {
  if (!session.showValidation) return "";
  if (session.correct || session.skipped) {
    return `<p class="dictation-gloss">${escapeHtml(session.line.gloss)}</p>`;
  }
  return `
    <div class="dictation-diff">
      ${session.validation
        .map((word) => {
          if (word.status === "hidden") {
            return `<span class="dictation-hidden">${"*".repeat(word.text.length)}</span>`;
          }
          const chars = [...word.text]
            .map((char, index) => {
              const mark = word.status === "wrong" && index === word.errorIndex ? " dictation-error" : "";
              return `<span class="${mark.trim()}">${escapeHtml(char)}</span>`;
            })
            .join("");
          return `<span class="dictation-${word.status}">${chars}</span>`;
        })
        .join("")}
    </div>
  `;
}

export function renderDictationThemes({ themes = [], reviews = [] } = {}) {
  const cards = themes
    .map(
      (theme) => `
        <a class="card theme-card" href="#/dictation/theme/${escapeHtml(theme.slug)}">
          <strong>${escapeHtml(theme.name)}</strong>
          <span class="theme-count">${theme.practiced}/${theme.total}</span>
        </a>
      `,
    )
    .join("");
  const reviewRows = reviews
    .map(
      (item) => `
        <a class="dialogue-row" href="#/dictation/${escapeHtml(item.id)}/review">
          ${escapeHtml(dialogueListLabel(item))}
          <span class="muted">${escapeHtml(item.completedDate || "")}</span>
        </a>
      `,
    )
    .join("");
  return `
    <div class="toolbar">
      <h1 class="page-title">Dictation</h1>
      <a class="button secondary" href="#/dictation/history">History</a>
    </div>
    <p class="lede">Choose a workplace theme. Practiced counts only finished dictation.</p>
    ${
      reviews.length
        ? `<section class="card write-review-list">
            <h2>Write review</h2>
            <p class="muted">Due Write dialogues. Review uses the same listen, type, rebuild, and word steps.</p>
            ${reviewRows}
          </section>`
        : ""
    }
    <section class="theme-grid">${cards}</section>
  `;
}

export function renderDictationThemeList({ theme = "", dialogues = [] } = {}) {
  const rows = dialogues
    .map((dialogue) => {
      const writeDone = Boolean(dialogue.writeDone);
      const dictationDone = Boolean(dialogue.dictationDone || dialogue.practiced);
      const doneCount = Number(writeDone) + Number(dictationDone);
      const label = `${dialogueListLabel(dialogue)}${doneCount === 1 ? " (1/2)" : ""}`;
      const classes = ["dialogue-row", doneCount === 2 ? "dialogue-done" : ""].filter(Boolean).join(" ");
      const review = dialogue.reviewDue
        ? `<a class="dialogue-review" href="#/dictation/${escapeHtml(dialogue.id)}/review">Review</a>`
        : "";
      return `<div class="${classes}"><a href="#/dictation/${escapeHtml(dialogue.id)}">${escapeHtml(label)}</a>${review}</div>`;
    })
    .join("");
  return `
    <p class="back-row"><a href="#/dictation">Back to themes</a></p>
    <h1 class="page-title">${escapeHtml(theme)}</h1>
    <section class="card dialogue-list">${rows}</section>
  `;
}

export function renderDialoguePractice({ pack, tab = "write", writeHtml = "", dictationHtml = "", speakHtml = "" } = {}) {
  const current = tab === "speak" || tab === "dictation" ? tab : "write";
  const body = current === "speak" ? speakHtml : current === "dictation" ? dictationHtml : writeHtml;
  return `
    <p class="back-row"><a href="#/dictation/theme/${escapeHtml(
      String(pack.theme || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    )}">Back to ${escapeHtml(pack.theme || "theme")}</a></p>
    <h1 class="page-title">${escapeHtml(dialogueListLabel(pack))}</h1>
    <div class="dialogue-tabs" role="tablist">
      <a class="dialogue-tab${current === "write" ? " is-on" : ""}" role="tab" data-tab="write" aria-selected="${current === "write"}" href="#/dictation/${escapeHtml(pack.id)}">Write</a>
      <a class="dialogue-tab${current === "dictation" ? " is-on" : ""}" role="tab" data-tab="dictation" aria-selected="${current === "dictation"}" href="#/dictation/${escapeHtml(pack.id)}/dictation">Dictation</a>
      <a class="dialogue-tab${current === "speak" ? " is-on" : ""}" role="tab" data-tab="speak" aria-selected="${current === "speak"}" href="#/dictation/${escapeHtml(pack.id)}/speak">Speak</a>
    </div>
    ${body}
  `;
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

function loopIcon() {
  return `
    <svg class="loop-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17 2.8 20.4 6.2 17 9.6"></path>
      <path d="M3.6 11.2V9.4A3.8 3.8 0 0 1 7.4 5.6h13"></path>
      <path d="M7 21.2 3.6 17.8 7 14.4"></path>
      <path d="M20.4 12.8v1.8a3.8 3.8 0 0 1-3.8 3.8h-13"></path>
    </svg>
  `;
}

export function renderDialogueSpeak({ pack, words = [], loopingWords = false, loopingDialogue = false, wordDialogHtml = "" } = {}) {
  const dayWords = (pack.words || []).map((source) => becWordBySource(words, source)).filter(Boolean);
  return `
    <div class="toolbar">
      <h2>Target words</h2>
      <div class="speak-passage-controls">
        <button type="button" class="icon-btn" data-action="play-dialogue-words" aria-label="Play words">${speakerIcon()}</button>
        <button type="button" class="icon-btn speak-loop${loopingWords ? " is-on" : ""}" data-action="toggle-word-loop" aria-pressed="${loopingWords ? "true" : "false"}" aria-label="${loopingWords ? "Stop repeating words" : "Repeat words"}">${loopIcon()}</button>
      </div>
    </div>
    <p class="lede speak-words">
      ${dayWords
        .map((word) => {
          return `<span class="speak-word-item"><button type="button" class="speak-word" data-action="speak-word" data-source="${escapeHtml(word.source)}">${escapeHtml(word.source)}</button><button type="button" class="icon-btn speak-word-play" data-action="play-word" data-id="${escapeHtml(word.id)}" aria-label="Play ${escapeHtml(word.word)}">${speakerIcon()}</button></span>`;
        })
        .join(" · ")}
    </p>
    ${wordDialogHtml}
    <section class="card vocab-start">
      <div class="toolbar">
        <h2>Dialogue</h2>
        <div class="speak-passage-controls">
          <button type="button" class="icon-btn" data-action="play-dialogue" aria-label="Play dialogue">${speakerIcon()}</button>
          <button type="button" class="icon-btn speak-loop${loopingDialogue ? " is-on" : ""}" data-action="toggle-dialogue-loop" aria-pressed="${loopingDialogue ? "true" : "false"}" aria-label="${loopingDialogue ? "Stop repeating dialogue" : "Repeat dialogue"}">${loopIcon()}</button>
        </div>
      </div>
      <div class="dialogue-script">
        ${pack.lines
          .map(
            (line) => `
              <p class="dialogue-line">
                <button type="button" class="icon-btn" data-action="play-dialogue-line" data-index="${line.index}" aria-label="Play sentence ${line.index}">${speakerIcon()}</button>
                <span class="dialogue-speaker">${line.speaker === "emma" ? "B" : "A"}</span>
                <span class="speak-passage">${speakPassageHtml(line.text, dayWords)}</span>
              </p>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

export function renderDictationPractice({ pack, session, calendarHtml = "" }) {
  const line = pack.lines[session.index];
  const hints = visibleDictationHints(
    extractProperNounHints(line.text),
    session.hinted,
    session.clickedHints,
  );
  const done = session.correct || session.skipped;
  const isMac = isMacPlatform(navigator.platform, navigator.userAgent);
  const shortcuts = replayShortcutOptions(isMac);
  const progress = ((session.index + 1) / pack.lines.length) * 100;
  return `
    ${calendarHtml}
    <p class="lede">${escapeHtml(speakerLabel(line.speaker))}</p>
    <section class="card dictation-player">
      <div class="dictation-meta">
        <span id="dictation-time">${formatClock(session.currentTime)} / ${formatClock(session.duration)}</span>
        <label>Speed
          <select data-dictation="rate">
            ${SPEED_OPTIONS.map((rate) => `<option value="${rate}" ${Number(session.rate) === rate ? "selected" : ""}>${rate}x</option>`).join("")}
          </select>
        </label>
        <label>Loop times
          <select data-dictation="loop">
            ${[1, 2, 3, 4, 5].map((count) => `<option value="${count}" ${Number(session.loopCount) === count ? "selected" : ""}>${count}</option>`).join("")}
          </select>
        </label>
        <label>Replay shortcut
          <select data-dictation="shortcut">
            ${shortcuts.map((option) => `<option value="${option.value}" ${session.shortcut === option.value ? "selected" : ""}>${option.label}</option>`).join("")}
          </select>
        </label>
      </div>
      <div class="dictation-controls">
        <button type="button" class="secondary" data-action="dictation-prev" ${session.index <= 0 ? "disabled" : ""}>Previous</button>
        <button type="button" class="dictation-play" data-action="dictation-toggle" aria-label="${session.playing ? "Pause" : "Play"}">${session.playing ? "Pause" : "Play"}</button>
        <button type="button" class="secondary" data-action="dictation-next-line" ${session.index >= pack.lines.length - 1 ? "disabled" : ""}>Next</button>
      </div>
      <div class="dictation-progress" aria-hidden="true"><span style="width:${progress}%"></span></div>
      <p class="muted">${session.index + 1} / ${pack.lines.length}</p>
    </section>
    ${
      hints.length
        ? `<div class="dictation-hints">${hints
            .map(
              (hint) =>
                `<button type="button" class="secondary" data-action="dictation-hint" data-hint="${escapeHtml(hint.name)}">Hint: ${escapeHtml(hint.name)} (Click to add)</button>`,
            )
            .join("")}</div>`
        : ""
    }
    <section class="card">
      <label class="sr-only" for="dictation-input">Type what you hear</label>
      ${
        done
          ? `<p class="dictation-answer">${escapeHtml(line.text)}</p>`
          : `<textarea id="dictation-input" class="dictation-input" rows="2" placeholder="Type what you hear...">${escapeHtml(session.input)}</textarea>`
      }
      ${renderValidation({ ...session, line })}
      <p class="muted">${session.fromRetry ? "" : "Press Enter to check the answer or go to the next sentence."}</p>
      <div class="actions quiz-actions">
        ${done ? "" : `<button type="button" class="secondary" data-action="dictation-skip">Skip</button>`}
        <button type="button" data-action="dictation-enter">${done ? "Next sentence" : "Check answer"}</button>
      </div>
    </section>
  `;
}

export function renderDictationMissing(dateKey, calendarHtml) {
  return `
    <h1 class="page-title">Dictation practice</h1>
    ${calendarHtml}
    <section class="card vocab-start">
      <p>No dictation dialogue is saved for ${escapeHtml(dateKey || "today")} yet.</p>
      <p><a href="#/review/add">Add today's 10 words</a></p>
    </section>
  `;
}

export function renderDictationResult({ pack, attempt }) {
  const minutes = Math.floor((attempt.duration || 0) / 60);
  const seconds = (attempt.duration || 0) % 60;
  return `
    <h1 class="page-title">Practice complete</h1>
    <p class="lede">${escapeHtml(dialogueListLabel(pack))} · ${attempt.correctCount} of ${attempt.totalCount} sentences correct.</p>
    <section class="card dictation-result-stat">
      <strong>${minutes}m ${seconds}s</strong>
      <span class="muted">Duration</span>
    </section>
    <section class="card">
      <h2>Review</h2>
      <div class="dictation-review">
        ${attempt.lines
          .map((line, index) => {
            const open = attempt.expanded === index;
            return `
              <div class="dictation-review-item">
                <button type="button" class="dictation-review-toggle" data-action="dictation-expand" data-index="${index}">
                  <span class="${line.correct ? "ok" : "bad"}">${line.correct ? "✓" : "✕"}</span>
                  <span>${escapeHtml(line.text)}</span>
                </button>
                ${
                  open
                    ? `<div class="dictation-review-detail">
                        <p>${escapeHtml(line.text)}</p>
                        ${line.correct ? "" : `<p class="dictation-user">${escapeHtml(line.userInput || "(No input)")}</p>`}
                        <p class="muted">${escapeHtml(line.gloss)}</p>
                      </div>`
                    : ""
                }
              </div>
            `;
          })
          .join("")}
      </div>
    </section>
    <div class="actions quiz-actions">
      <a class="button" href="#/dictation/${escapeHtml(pack.id || pack.date)}/dictation">Back</a>
      <button type="button" class="secondary" data-action="dictation-retry">Practice again</button>
    </div>
  `;
}

export function currentDictationAudio(pack, index) {
  const line = pack.lines[index];
  return dictationAudioUrl(pack.id || pack.date, line.index);
}

export function renderDictationHistory({
  items = [],
  words = [],
  date = "",
  calendarOpen = false,
  month = "",
  months = [],
  today = "",
} = {}) {
  const rows = items.length
    ? items
        .map(
          (item) => `
            <a class="dictation-history-row" href="#/dictation/${escapeHtml(item.dialogueId || item.date)}">
              <span>${escapeHtml(item.dialogueId ? dialogueListLabel({ id: item.dialogueId, title: item.title }) : item.date || "Unknown")}</span>
              <span>${formatClock(item.duration)}</span>
              <span>${escapeHtml(formatCompletedAt(item.completedAt))}</span>
              <span>${escapeHtml(item.terminal || "Unknown")}</span>
            </a>
          `,
        )
        .join("")
    : `<p class="muted">No dictation practice is saved${date ? ` for ${escapeHtml(date)}` : ""} yet.</p>`;
  return `
    <div class="toolbar">
      <h1 class="page-title">Dictation history</h1>
      <a class="button secondary" href="#/dictation/words">Unknown words</a>
    </div>
    <p class="lede">Practiced dictation, newest first, with the dialogue, duration, finish time, and terminal.</p>
    <form class="card dictation-history-filter" id="dictation-history-filter">
      <div class="history-date-field">
        <span>Practice date</span>
        ${renderEnglishDatePicker({
          name: "history-date",
          dateKey: date,
          month,
          open: calendarOpen,
          months,
          today,
          emptyLabel: "Choose date",
          toggleAction: "toggle-history-calendar",
          closeAction: "close-history-calendar",
          monthAction: "history-month",
          dateAction: "history-date",
          dialogId: "history-calendar-dialog",
          titleId: "history-calendar-title",
        })}
      </div>
      <div class="actions">
        <button type="submit">Show history</button>
        <a class="button secondary" href="#/dictation/history">Show all</a>
        <a class="button secondary" href="#/dictation">Back to dictation</a>
      </div>
    </form>
    <section class="card dictation-history">
      <div class="dictation-history-head" aria-hidden="true">
        <span>Dialogue</span>
        <span>Duration</span>
        <span>Completed</span>
        <span>Terminal</span>
      </div>
      ${rows}
    </section>
    <section class="card">
      <h2>Unknown words</h2>
      ${
        words.length
          ? `<p class="write-word-list">${words
              .map((item) => `<a href="#/dictation/words/${escapeHtml(item.date)}">${escapeHtml(item.word)}</a>`)
              .join("")}</p>`
          : `<p class="muted">No unknown words are saved${date ? ` for ${escapeHtml(date)}` : ""} yet.</p>`
      }
    </section>
  `;
}
