import {
  currentWriteLine,
  writeCanGoNext,
  writeCanGoPrevious,
  writePracticeFocus,
  writeSentenceTokens,
  writeTypingChars,
  writeUnscrambleText,
} from "./write.js";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function progressWidth(session) {
  const total = session.lineIndexes?.length || 0;
  if (!total) return 0;
  if (session.phase === "cloze" || session.phase === "done") return 100;
  return Math.round(((session.index || 0) / total) * 100);
}

function renderTypingSentence(session) {
  return writeTypingChars(session.typing)
    .map((item) => `<span class="write-char write-${item.status}">${escapeHtml(item.char)}</span>`)
    .join("");
}

function shortcutHint(session) {
  if (session.phase === "ready") return { enter: "Start" };
  if (session.phase === "listen") return { enter: "Start typing" };
  if (session.phase === "type") return { enter: "Type the sentence" };
  if (session.phase === "unscramble") return { enter: "Rebuild the sentence" };
  if (session.phase === "review") return { enter: "Confirm" };
  return { enter: "Continue" };
}

function renderShortcuts(session) {
  if (session.phase === "ready") return "";
  const hint = shortcutHint(session);
  return `
    <div class="write-shortcuts">
      ${session.phase === "type" || session.phase === "listen" ? `<span><kbd>esc</kbd> Back</span>` : ""}
      <span><kbd>space</kbd> ${session.phase === "type" ? "Skip punctuation" : "Replay audio"}</span>
      <span><kbd>enter</kbd> ${escapeHtml(hint.enter)}</span>
    </div>
  `;
}

function renderRelisten(session) {
  const previous = writeCanGoPrevious(session);
  const next = writeCanGoNext(session);
  const skipAction = session.phase === "unscramble"
    ? "write-skip-unscramble"
    : session.phase === "review"
      ? "write-skip-words"
      : "";
  if (!previous && !next && !skipAction) return "";
  return `
    <div class="write-line-nav">
      ${previous ? `<button type="button" class="write-relisten" data-action="write-relisten" aria-label="Previous sentence">← Previous</button>` : ""}
      ${skipAction ? `<button type="button" class="secondary" data-action="${skipAction}">Skip</button>` : ""}
      ${next ? `<button type="button" class="write-relisten" data-action="write-next-line" aria-label="Next sentence">Next →</button>` : ""}
    </div>
  `;
}

function renderWriteReady(session) {
  return `
    <section class="write-stage write-ready">
      <p class="lede">${session?.review ? "Review this dialogue. Listen to each sentence, then type it." : "Listen to each sentence, then type it."}</p>
      <button type="button" class="write-start" data-action="write-begin">Start</button>
    </section>
  `;
}

function renderPickSentence(text, session) {
  const selected = new Set(session.selectedWords || []);
  return writeSentenceTokens(text)
    .map((token) => {
      if (!token.word) return escapeHtml(token.text);
      const on = selected.has(token.word) ? " is-on" : "";
      return `<button type="button" class="write-pick-word${on}" data-action="write-pick-word" data-word="${escapeHtml(token.word)}">${escapeHtml(token.text)}</button>`;
    })
    .join("");
}

function renderPickWords(session) {
  return `
    <div class="write-pick">
      <p class="muted">Select unknown words, then confirm.</p>
      <div class="actions quiz-actions">
        <button type="button" class="secondary" data-action="write-retry-line">Practice again</button>
        <button type="button" data-action="write-confirm-words">Confirm</button>
      </div>
    </div>
  `;
}

function renderCloze(session) {
  const questions = session.cloze || [];
  return `
    <section class="write-stage">
      <div class="write-progress" aria-hidden="true"><span style="width:100%"></span></div>
      <h2>Check the dialogue</h2>
      <p class="lede">Choose the missing word in each sentence.</p>
      ${questions
        .map((question, offset) => {
          const selected = session.answers?.[offset] || "";
          return `
            <div class="write-cloze-item">
              <p class="write-cloze-stem">${escapeHtml(question.stem)}</p>
              <div class="write-cloze-options">
                ${question.options
                  .map(
                    (option) => `
                      <button type="button" class="secondary${selected === option ? " is-on" : ""}" data-action="write-cloze" data-index="${offset}" data-option="${escapeHtml(option)}">${escapeHtml(option)}</button>
                    `,
                  )
                  .join("")}
              </div>
            </div>
          `;
        })
        .join("")}
      <div class="actions quiz-actions">
        <button type="button" data-action="write-cloze-submit">Check answers</button>
      </div>
    </section>
  `;
}

function renderDone(session) {
  const result = session.result || { correctCount: 0, totalCount: 0, retried: false };
  return `
    <section class="write-stage">
      <div class="write-progress" aria-hidden="true"><span style="width:100%"></span></div>
      <h2>${session.review ? "Write review complete" : "Write complete"}</h2>
      <p>${result.correctCount} of ${result.totalCount} sentences correct${result.retried ? " after retry" : ""}.</p>
      <div class="actions quiz-actions">
        <button type="button" data-action="write-again">Practice again</button>
        <a class="button secondary" href="#/dictation/words">Unknown words</a>
        ${session.review ? `<a class="button secondary" href="#/dictation">Back to Dictation</a>` : ""}
      </div>
    </section>
  `;
}

export function renderWritePractice({ pack, session } = {}) {
  if (!pack || !session) return "";
  if (session.phase === "ready") return renderWriteReady(session);
  if (session.phase === "cloze") return renderCloze(session);
  if (session.phase === "done") return renderDone(session);

  const line = currentWriteLine(pack, session);
  if (!line) return "";
  const listen = session.phase === "listen";
  const typing = session.phase === "type";
  const unscramble = session.phase === "unscramble";
  const review = session.phase === "review";
  const focus = writePracticeFocus(session.phase);

  return `
    <section class="write-stage${focus ? " is-focus" : ""}${typing ? " is-typing" : ""}">
      <div class="write-progress" aria-hidden="true"><span style="width:${progressWidth(session)}%"></span></div>
      ${
        listen
          ? `<p class="write-sentence write-blind">${escapeHtml(line.text)}</p>
             <button type="button" class="write-start" data-action="write-start">Start typing</button>`
          : ""
      }
      ${
        typing
          ? `<p class="write-sentence" id="write-sentence">${renderTypingSentence(session)}</p>
             <label class="sr-only" for="write-input">Type the sentence</label>
             <input id="write-input" class="write-input" autocomplete="off" autocapitalize="off" spellcheck="false" />`
          : ""
      }
      ${
        unscramble
          ? `<p class="write-hint">Choose phrases in order, or type their first letters.</p>
             <p class="write-sentence write-build">${escapeHtml(writeUnscrambleText(session.unscramble))}<span class="write-caret" aria-hidden="true"></span></p>
             <div class="write-chips">
               ${(session.unscramble?.remaining || [])
                 .map((phrase) => {
                   const wrong = session.unscramble?.wrong === phrase ? " is-wrong" : "";
                   return `<button type="button" class="secondary write-chip${wrong}" data-action="write-chip" data-word="${escapeHtml(phrase)}">${escapeHtml(phrase)}</button>`;
                 })
                 .join("")}
             </div>`
          : ""
      }
      ${
        review
          ? `<p class="write-sentence write-pick-sentence">${renderPickSentence(line.text, session)}</p>
             ${renderPickWords(session)}`
          : ""
      }
      ${renderShortcuts(session)}
      ${renderRelisten(session)}
    </section>
  `;
}

export function renderWriteWordsByDate({ groups = [], date = "" } = {}) {
  const body = groups.length
    ? groups
        .map(
          (group) => `
            <section class="card write-word-day">
              <h2><a href="#/dictation/words/${escapeHtml(group.date)}">${escapeHtml(group.date)}</a></h2>
              <p class="write-word-list">
                ${group.words.map((item) => `<span>${escapeHtml(item.word)}</span>`).join("")}
              </p>
            </section>
          `,
        )
        .join("")
    : `<p class="muted">No unknown words are saved${date ? ` for ${escapeHtml(date)}` : ""} yet.</p>`;
  return `
    <h1 class="page-title">Unknown words</h1>
    <p class="lede">Words selected after Write, grouped by date.</p>
    <p class="back-row"><a href="#/dictation/history">Back to dictation history</a></p>
    ${body}
  `;
}
