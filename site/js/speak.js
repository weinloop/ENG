import { findStoryMatches } from "./marks.js";

export function wordCount(text) {
  return (String(text || "").match(/[A-Za-z0-9']+/g) || []).length;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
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

export function speakPassageToolbarHtml(looping) {
  const on = Boolean(looping);
  return `
    <div class="toolbar">
      <h2>Short passage</h2>
      <div class="speak-passage-controls">
        <button type="button" class="icon-btn" data-action="play-speak" data-kind="passage" aria-label="Play passage">${speakerIcon()}</button>
        <button type="button" class="icon-btn speak-loop${on ? " is-on" : ""}" data-action="toggle-speak-loop" aria-pressed="${on ? "true" : "false"}" aria-label="${on ? "Stop repeating passage" : "Repeat passage"}">${loopIcon()}</button>
      </div>
    </div>
  `;
}

export function speakPassageHtml(passage, words) {
  const text = String(passage || "");
  const matches = findStoryMatches(text, words);
  const byId = new Map((words || []).map((item) => [item.id, item]));
  let html = "";
  let cursor = 0;
  for (const match of matches) {
    html += escapeHtml(text.slice(cursor, match.start));
    const item = byId.get(match.id) || {};
    const source = item.source || item.word || "";
    html += `<button type="button" class="speak-passage-word" data-action="speak-word" data-source="${escapeHtml(source)}"><strong>${escapeHtml(text.slice(match.start, match.end))}</strong></button>`;
    cursor = match.end;
  }
  html += escapeHtml(text.slice(cursor));
  return html;
}

export function packForDate(packs, dateKey) {
  return (packs || []).find((item) => item.date === dateKey) || null;
}

export function wordBySource(words, source) {
  const key = String(source || "").toLowerCase();
  return (words || []).find((item) => String(item.source || item.word || "").toLowerCase() === key) || null;
}

export function speakingDates(packs, groups) {
  const dates = new Set();
  for (const pack of packs || []) {
    if (pack?.date) dates.add(pack.date);
  }
  for (const group of groups || []) {
    if (group?.date) dates.add(group.date);
  }
  return [...dates].sort((left, right) => right.localeCompare(left));
}

export function resolveSpeakDate(requested, dates, today) {
  const list = dates || [];
  if (requested && list.includes(requested)) return requested;
  if (today && list.includes(today)) return today;
  return list[0] || "";
}

export function monthKey(dateKey) {
  return String(dateKey || "").slice(0, 7);
}

export function shiftMonth(month, delta) {
  const [year, mon] = String(month || "").split("-").map(Number);
  const date = new Date(Date.UTC(year, mon - 1 + Number(delta || 0), 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function calendarDays(month) {
  const [year, mon] = String(month || "").split("-").map(Number);
  if (!year || !mon) return [];
  const first = new Date(Date.UTC(year, mon - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const cells = [];
  for (let index = 0; index < first.getUTCDay(); index += 1) {
    cells.push({ date: "", day: "" });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      date: `${year}-${String(mon).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      day,
    });
  }
  while (cells.length % 7) cells.push({ date: "", day: "" });
  return cells;
}

export function isSpeakDateAvailable(dateKey, dates) {
  return Boolean(dateKey) && (dates || []).includes(dateKey);
}

export function learnedDateSet(saved) {
  return [...new Set((saved?.dates || []).filter(Boolean))].sort();
}

export function toggleLearnedDate(dates, dateKey) {
  const next = new Set(learnedDateSet({ dates }));
  if (!dateKey) return [...next].sort();
  if (next.has(dateKey)) next.delete(dateKey);
  else next.add(dateKey);
  return [...next].sort();
}

export function speakWordDetail(svg, definition, example) {
  const picture = svg ? `<div class="word-pictogram-wrap">${svg}</div>` : "";
  return `
    <div class="speak-word-detail">
      ${picture}
      <p class="definition">${definition}</p>
      <p class="speak-gap" aria-hidden="true"></p>
      <p class="speak-example">${example}</p>
    </div>
  `;
}

export function readerWordDetail(svg, definitionDetail, synonyms, antonyms, example, pronunciation = "") {
  const picture = svg ? `<div class="word-pictogram-wrap">${svg}</div>` : "";
  const synonymText = (synonyms || []).join(", ");
  const antonymText = (antonyms || []).join(", ");
  const exampleBlock = pronunciation
    ? `<div class="speak-example-row"><p class="speak-example">${example}</p>${pronunciation}</div>`
    : `<p class="speak-example">${example}</p>`;
  return `
    <div class="speak-word-detail">
      ${picture}
      <p class="definition">${definitionDetail}</p>
      <p class="word-relations"><span class="relation-label">Synonyms</span> ${synonymText}</p>
      <p class="word-relations"><span class="relation-label">Antonyms</span> ${antonymText}</p>
      <p class="speak-gap" aria-hidden="true"></p>
      ${exampleBlock}
    </div>
  `;
}

export function buildFallbackPack(dateKey, words) {
  const items = (words || []).slice(0, 10);
  const sentences = items.slice(0, 5).map((item) => item.example || `Please use ${item.word} in a short sentence.`);
  while (sentences.length < 5 && items.length) {
    sentences.push(items[sentences.length % items.length].example);
  }
  let passage = items.map((item) => item.example).join(" ");
  const tokens = passage.match(/[A-Za-z0-9']+/g) || [];
  if (tokens.length > 60) {
    passage = tokens.slice(0, 58).join(" ") + ".";
  }
  return {
    date: dateKey,
    words: items.map((item) => item.source || item.word),
    sentences,
    passage,
    passageWords: wordCount(passage),
    fallback: true,
  };
}
