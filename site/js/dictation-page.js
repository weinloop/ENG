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

export function renderDictationPractice({ pack, session, calendarHtml }) {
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
    <h1 class="page-title">Dictation practice</h1>
    ${calendarHtml}
    <p class="lede">${escapeHtml(pack.date)} · ${escapeHtml(pack.title)} · ${escapeHtml(speakerLabel(line.speaker))}</p>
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
    <p class="lede">${escapeHtml(pack.date)} · ${attempt.correctCount} of ${attempt.totalCount} sentences correct.</p>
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
      <a class="button" href="#/dictation/${escapeHtml(pack.date)}">Back</a>
      <button type="button" class="secondary" data-action="dictation-retry">Practice again</button>
    </div>
  `;
}

export function currentDictationAudio(pack, index) {
  const line = pack.lines[index];
  return dictationAudioUrl(pack.date, line.index);
}

export function renderDictationHistory({
  items = [],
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
            <a class="dictation-history-row" href="#/dictation/${escapeHtml(item.date)}">
              <span>${escapeHtml(item.date || "Unknown")}</span>
              <span>${formatClock(item.duration)}</span>
              <span>${escapeHtml(formatCompletedAt(item.completedAt))}</span>
              <span>${escapeHtml(item.terminal || "Unknown")}</span>
            </a>
          `,
        )
        .join("")
    : `<p class="muted">No dictation practice is saved${date ? ` for ${escapeHtml(date)}` : ""} yet.</p>`;
  return `
    <h1 class="page-title">Dictation history</h1>
    <p class="lede">Practiced dictation, with the lesson date, duration, finish time, and terminal.</p>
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
        <span>Date</span>
        <span>Duration</span>
        <span>Completed</span>
        <span>Terminal</span>
      </div>
      ${rows}
    </section>
  `;
}
