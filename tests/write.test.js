import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { packForDialogue } from "../site/js/bec.js";
import { renderDialoguePractice } from "../site/js/dictation-page.js";
import {
  addWriteUnknownWords,
  applyWriteKey,
  buildWriteCloze,
  chooseWriteUnscramble,
  createWriteSession,
  createWriteTyping,
  createWriteUnscramble,
  advanceWriteReviewLine,
  beginWritePractice,
  dialoguePracticeTab,
  groupWriteWordsByDate,
  retreatWriteLine,
  writeAutoPlayOnRender,
  writePracticeFocus,
  scoreWriteCloze,
  addWriteReview,
  applyWriteReviewResult,
  dueWriteReviewIds,
  missingWriteReviewIds,
  skipWriteReview,
  skipWriteUnscramble,
  shuffleWriteWords,
  typeWriteText,
  writeLinePhrases,
  writeLineWords,
  writeTypingChars,
  writeUnscrambleText,
} from "../site/js/write.js";
import { renderWritePractice, renderWriteWordsByDate } from "../site/js/write-page.js";
import { renderDictationHistory } from "../site/js/dictation-page.js";

const bec = JSON.parse(readFileSync(new URL("../site/content/bec.json", import.meta.url)));

test("a dialogue practice page lists Write, Dictation, and Speak, and opens Write by default", () => {
  const pack = packForDialogue(bec.dialogues, "002");
  const html = renderDialoguePractice({
    pack,
    tab: "write",
    writeHtml: "<section>write body</section>",
    dictationHtml: "<section>dictation body</section>",
    speakHtml: "<section>speak body</section>",
  });
  const writeAt = html.indexOf('data-tab="write"');
  const dictationAt = html.indexOf('data-tab="dictation"');
  const speakAt = html.indexOf('data-tab="speak"');
  assert.ok(writeAt >= 0 && dictationAt > writeAt && speakAt > dictationAt);
  assert.match(html, /href="#\/dictation\/002"/);
  assert.match(html, /href="#\/dictation\/002\/dictation"/);
  assert.match(html, /href="#\/dictation\/002\/speak"/);
  assert.match(html, /write body/);
  assert.doesNotMatch(html, /dictation body/);
  assert.equal(dialoguePracticeTab(""), "write");
  assert.equal(dialoguePracticeTab("write"), "write");
  assert.equal(dialoguePracticeTab("dictation"), "dictation");
  assert.equal(dialoguePracticeTab("speak"), "speak");
  assert.equal(dialoguePracticeTab("result"), "dictation");
});

test("Write typing ignores capital letters", () => {
  const typed = typeWriteText("we still have a vacancy.", "We still have a vacancy.");
  assert.equal(typed.complete, true);
  assert.equal(typed.error, false);
});

test("a wrong letter still moves the cursor forward so Backspace can fix it", () => {
  let state = createWriteTyping("We still");
  state = applyWriteKey(state, "x");
  assert.equal(state.index, 1);
  assert.equal(state.error, true);
  assert.equal(state.complete, false);
  const chars = writeTypingChars(state);
  assert.equal(chars[0].status, "wrong");
  assert.equal(chars[1].status, "current");
  state = applyWriteKey(state, "Backspace");
  assert.equal(state.index, 0);
  state = applyWriteKey(state, "w");
  assert.equal(state.index, 1);
  assert.equal(state.error, false);
});

test("Space on a letter does not move the typing cursor", () => {
  let state = createWriteTyping("Finance says");
  state = applyWriteKey(state, " ");
  assert.equal(state.index, 0);
  assert.equal(state.error, true);
  assert.equal(writeTypingChars(state)[0].status, "current");
});

test("Space skips punctuation that is not part of a word", () => {
  let state = createWriteTyping("I agree. The last candidate had a strong profile, but I was not sure.");
  state = typeWriteText("i agree", state.target, state);
  assert.equal(state.complete, false);
  state = applyWriteKey(state, " ");
  assert.equal(state.error, false);
  state = typeWriteText("the last candidate had a strong profile", state.target, state);
  state = applyWriteKey(state, " ");
  state = typeWriteText("but i was not sure", state.target, state);
  state = applyWriteKey(state, " ");
  assert.equal(state.complete, true);
});

test("a word still needs its apostrophe or hyphen", () => {
  const missingApostrophe = typeWriteText("each persons occupation", "each person's occupation");
  assert.equal(missingApostrophe.complete, false);
  assert.equal(missingApostrophe.index > 0, true);

  const withApostrophe = typeWriteText("each person's occupation", "each person's occupation");
  assert.equal(withApostrophe.complete, true);

  const missingHyphen = typeWriteText("job sharing for the remaining posts", "job-sharing for the remaining posts?");
  assert.equal(missingHyphen.complete, false);
  assert.equal(missingHyphen.index > 0, true);

  let hyphen = typeWriteText("job-sharing for the remaining posts", "job-sharing for the remaining posts?");
  hyphen = applyWriteKey(hyphen, " ");
  assert.equal(hyphen.complete, true);
});

test("opening Write from the dialogue list shows Start before the listen page", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  const session = createWriteSession(pack);
  assert.equal(session.phase, "ready");
  assert.equal(session.index, 0);
  assert.equal(session.progressIndex, 0);
  assert.equal(writePracticeFocus("ready"), false);
  const html = renderWritePractice({ pack, session, words: bec.words });
  const page = renderDialoguePractice({ pack, tab: "write", writeHtml: html });
  assert.match(page, /data-tab="write"/);
  assert.match(page, /data-tab="dictation"/);
  assert.match(page, /data-tab="speak"/);
  assert.match(html, /data-action="write-begin"/);
  assert.match(html, />Start</);
  assert.match(html, /Listen to each sentence, then type it/);
  assert.doesNotMatch(html, /<h2>Write<\/h2>/);
  const css = readFileSync(new URL("../site/css/app.css", import.meta.url), "utf8");
  assert.match(css, /\.write-ready\s*\{[^}]*justify-content:\s*center/);
  assert.match(css, /\.write-ready\s*\{[^}]*align-items:\s*center/);
  assert.match(css, /\.write-ready\s*\{[^}]*text-align:\s*center/);
  assert.doesNotMatch(html, /write-blind/);
  assert.doesNotMatch(html, /Start typing/);
  assert.doesNotMatch(html, /is-focus/);
  const started = beginWritePractice(session, pack);
  assert.equal(started.phase, "listen");
  const listen = renderWritePractice({ pack, session: started, words: bec.words });
  assert.match(listen, /write-blind/);
  assert.match(listen, /Start typing/);
  assert.match(listen, /Replay audio/);
  assert.match(listen, /is-focus/);
  assert.match(listen, new RegExp(pack.lines[0].text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.doesNotMatch(listen, /Show translation/);
  assert.doesNotMatch(listen, />Help</);
});

test("Escape on the listen page returns to the Write Dictation Speak page", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  const html = renderWritePractice({
    pack,
    session: { ...beginWritePractice(createWriteSession(pack), pack), heard: true },
    words: bec.words,
  });
  assert.match(html, /esc/i);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /event\.key === "Escape" && session\.phase === "listen"/);
  assert.match(app, /phase: "ready"/);
});

test("unscramble prefers phrases and keeps few single-word pieces", () => {
  const words = writeLineWords("Have you considered job-sharing for the remaining posts?");
  assert.deepEqual(words, ["Have", "you", "considered", "job-sharing", "for", "the", "remaining", "posts"]);
  const phrases = writeLinePhrases("Have you considered job-sharing for the remaining posts?", [
    "job-sharing",
    "headcount",
  ]);
  assert.ok(phrases.includes("job-sharing"));
  assert.ok(phrases.some((item) => item.includes(" ")));
  assert.ok(phrases.filter((item) => !item.includes(" ")).length <= 1);
  const clauses = writeLinePhrases(
    "That redundancy would cut headcount, but we still need adequate cover. Have you considered job-sharing for the remaining posts?",
    ["job-sharing", "headcount", "redundancy"],
  );
  assert.equal(clauses.some((item) => /cover Have/.test(item)), false);
  const shuffled = shuffleWriteWords(phrases, () => 0);
  assert.equal(shuffled.length, phrases.length);
  assert.deepEqual([...shuffled].sort(), [...phrases].sort());
});

test("unscramble automatically restores necessary clause commas", () => {
  const text = "I agree. The last candidate had a strong profile, but I was not sure she had the confidence to represent us with senior clients.";
  let state = createWriteUnscramble(text, () => 0, ["profile", "confidence"]);
  const commaAt = state.phrases.findIndex((phrase, index) => {
    const next = state.phrases[index + 1] || "";
    return /profile$/i.test(phrase) && /^but$/i.test(next.split(" ")[0] || "");
  });
  assert.ok(commaAt >= 0);
  for (let index = 0; index <= commaAt; index += 1) {
    state = chooseWriteUnscramble(state, state.phrases[index]);
  }
  assert.match(writeUnscrambleText(state), /profile,/);
  assert.doesNotMatch(writeUnscrambleText(state), /profile but/);
  const pack = packForDialogue(bec.dialogues, "001");
  const html = renderWritePractice({
    pack,
    session: {
      ...createWriteSession(pack),
      phase: "unscramble",
      unscramble: state,
    },
    words: bec.words,
  });
  assert.match(html, /profile,/);
  while (!state.complete) state = chooseWriteUnscramble(state, state.phrases[state.placed.length]);
  assert.match(writeUnscrambleText(state), /profile, but/);
});

test("a wrong unscramble click marks that phrase", () => {
  const state = createWriteUnscramble(
    "Have you considered job-sharing for the remaining posts?",
    () => 0,
    ["job-sharing"],
  );
  const wrong = state.remaining.find((item) => item !== state.phrases[0]);
  const next = chooseWriteUnscramble(state, wrong);
  assert.equal(next.error, true);
  assert.equal(next.wrong, wrong);
  const pack = packForDialogue(bec.dialogues, "002");
  const session = {
    ...createWriteSession(pack),
    phase: "unscramble",
    unscramble: next,
  };
  const html = renderWritePractice({ pack, session, words: bec.words });
  assert.match(html, /write-chip is-wrong/);
  assert.match(html, /write-stage is-focus/);
  assert.match(html, /Choose phrases in order, or type their first letters/);
  assert.match(html, /write-caret/);
});

test("the group test blanks BEC words from the same dialogue", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  const questions = buildWriteCloze(pack, bec.words, () => 0);
  assert.equal(questions.length, pack.lines.length);
  assert.ok(questions.some((item) => pack.words.includes(item.answer)));
  for (const question of questions) {
    assert.match(question.stem, /______/);
    assert.equal(question.options.includes(question.answer), true);
    assert.ok(question.options.length >= 2);
  }
  const scored = scoreWriteCloze(
    questions,
    questions.map((item) => item.answer),
  );
  assert.equal(scored.correctCount, questions.length);
  assert.deepEqual(scored.wrongIndexes, []);
});

test("unscramble can be skipped and then asks for unknown words", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  const session = {
    ...createWriteSession(pack),
    phase: "unscramble",
    unscramble: createWriteUnscramble(pack.lines[0].text, () => 0, pack.words),
  };
  const html = renderWritePractice({ pack, session, words: bec.words });
  assert.match(html, /data-action="write-skip-unscramble"/);
  assert.match(html, />Skip</);
  const next = skipWriteUnscramble(session);
  assert.equal(next.phase, "review");
  assert.deepEqual(next.selectedWords, []);
  const review = renderWritePractice({ pack, session: next, words: bec.words });
  assert.match(review, /Select unknown words, then confirm/);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /write-skip-unscramble/);
  assert.match(app, /skipWriteUnscramble/);
  assert.ok(html.indexOf("write-shortcuts") < html.indexOf("write-skip-unscramble"));
  assert.match(html, /write-line-nav[\s\S]*write-skip-unscramble/);
  const later = renderWritePractice({
    pack,
    session: {
      ...session,
      index: 1,
      progressIndex: 1,
      heard: true,
    },
    words: bec.words,
  });
  assert.match(later, /write-line-nav[\s\S]*write-relisten[\s\S]*write-skip-unscramble/);
});

test("unknown-word pick can be skipped without saving words", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  const session = {
    ...createWriteSession(pack),
    phase: "review",
    selectedWords: ["vacancy"],
  };
  const html = renderWritePractice({ pack, session, words: bec.words });
  assert.match(html, /data-action="write-skip-words"/);
  assert.match(html, />Skip</);
  const next = skipWriteReview(session, pack, bec.words);
  assert.equal(next.phase, "listen");
  assert.equal(next.index, 1);
  assert.deepEqual(next.selectedWords, []);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /write-skip-words/);
  assert.match(app, /skipWriteReview/);
  assert.ok(html.indexOf("write-shortcuts") < html.indexOf("write-skip-words"));
  assert.match(html, /write-line-nav[\s\S]*write-skip-words/);
  assert.doesNotMatch(html.slice(html.indexOf("quiz-actions"), html.indexOf("write-shortcuts")), /write-skip-words/);
  const later = renderWritePractice({
    pack,
    session: {
      ...session,
      index: 1,
      progressIndex: 1,
      heard: true,
    },
    words: bec.words,
  });
  assert.match(later, /write-line-nav[\s\S]*write-relisten[\s\S]*write-skip-words/);
});

test("after a sentence, Write lets the learner pick unknown words and confirm them", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  const session = {
    ...createWriteSession(pack),
    phase: "review",
    selectedWords: ["vacancy"],
  };
  const html = renderWritePractice({ pack, session, words: bec.words });
  assert.match(html, /write-pick-sentence/);
  assert.match(html, /data-action="write-pick-word"/);
  assert.match(html, /data-word="vacancy"/);
  assert.match(html, /Confirm/);
  assert.doesNotMatch(html, /data-word="We still have"/);
  assert.doesNotMatch(html, /data-word="a vacancy in"/);
  assert.doesNotMatch(html, /class="write-chips"/);
  assert.doesNotMatch(html, /Show translation/);
  assert.match(html, /write-stage is-focus/);
});

test("Write stays on the current page until every sentence is finished, then returns", () => {
  assert.equal(writePracticeFocus("ready"), false);
  assert.equal(writePracticeFocus("listen"), true);
  assert.equal(writePracticeFocus("type"), true);
  assert.equal(writePracticeFocus("unscramble"), true);
  assert.equal(writePracticeFocus("review"), true);
  assert.equal(writePracticeFocus("cloze"), false);
  assert.equal(writePracticeFocus("done"), false);
  const pack = packForDialogue(bec.dialogues, "001");
  const cloze = renderWritePractice({
    pack,
    session: { ...createWriteSession(pack), phase: "cloze", cloze: [] },
    words: bec.words,
  });
  assert.doesNotMatch(cloze, /is-focus/);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /writePracticeFocus/);
  assert.match(app, /write-focus/);
});

test("finished Write audio does not start playing again by itself", () => {
  assert.equal(writeAutoPlayOnRender({ phase: "listen", fromNavigation: false, skipAutoPlay: true }), false);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /session\.heard = true/);
  assert.match(app, /session\.skipAutoPlay = true/);
  assert.doesNotMatch(app, /session\.skipAutoPlay = false;\n  document\.body\.classList\.toggle\("write-focus"/);
});

test("opening a dialogue from navigation starts Write on the practice page", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  assert.equal(createWriteSession(pack).phase, "ready");
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /resetWriteSession/);
  assert.match(app, /const previousRouteKey = state\.lastRouteKey;/);
  assert.match(app, /sameDialoguePracticeRoute\(previousRouteKey, parts\[1\]\)/);
  assert.match(app, /finally \{\s*state\.lastRouteKey = parts\.join\("\/"\);/);
  assert.match(app, /write-begin/);
});

test("Write does not autoplay when opening or switching Write Dictation Speak", () => {
  assert.equal(writeAutoPlayOnRender({ phase: "listen", fromNavigation: true }), false);
  assert.equal(writeAutoPlayOnRender({ phase: "listen", fromNavigation: false, skipAutoPlay: true }), false);
  assert.equal(writeAutoPlayOnRender({ phase: "type", fromNavigation: false }), false);
  assert.equal(writeAutoPlayOnRender({ phase: "listen", fromNavigation: false, skipAutoPlay: false }), true);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /writeAutoPlayOnRender/);
  assert.match(app, /fromNavigation: Boolean\(session\.fromNavigation\)/);
});

test("the typing page can leave with Escape and does not replay audio with Space", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  const session = {
    ...createWriteSession(pack),
    phase: "type",
    typing: { target: pack.lines[0].text, index: 1, typed: "W", error: false, complete: false },
  };
  const html = renderWritePractice({ pack, session, words: bec.words });
  assert.match(html, /esc/i);
  assert.match(html, /Back/);
  assert.doesNotMatch(html, /Replay audio/);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /event\.key === "Escape"/);
  assert.match(app, /session\.phase === "type"/);
  assert.doesNotMatch(app, /event\.key === " " && !writeSpaceSkipsPunctuation/);
});

test("a new sentence can go back, and only then shows a next sentence button", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  const before = renderWritePractice({
    pack,
    session: { ...createWriteSession(pack), phase: "listen", heard: false, progressIndex: 0 },
    words: bec.words,
  });
  assert.doesNotMatch(before, /data-action="write-relisten"/);
  assert.doesNotMatch(before, /data-action="write-next-line"/);
  const current = renderWritePractice({
    pack,
    session: { ...createWriteSession(pack), phase: "listen", heard: true, index: 1, progressIndex: 1 },
    words: bec.words,
  });
  assert.match(current, /data-action="write-relisten"/);
  assert.match(current, /Previous/);
  assert.doesNotMatch(current, /data-action="write-next-line"/);
  assert.ok(current.indexOf("write-shortcuts") < current.indexOf("write-relisten"));
  const retreated = retreatWriteLine(
    { ...createWriteSession(pack), index: 1, progressIndex: 1, phase: "listen", heard: true },
    pack,
  );
  assert.equal(retreated.index, 0);
  assert.equal(retreated.progressIndex, 1);
  assert.equal(retreated.phase, "listen");
  const previous = renderWritePractice({ pack, session: retreated, words: bec.words });
  assert.match(previous, /data-action="write-next-line"/);
  assert.match(previous, /Next/);
  const returned = advanceWriteReviewLine(retreated, pack);
  assert.equal(returned.index, 1);
  assert.equal(returned.progressIndex, 1);
  assert.equal(returned.phase, "listen");
  const returnedHtml = renderWritePractice({ pack, session: returned, words: bec.words });
  assert.match(returnedHtml, /data-action="write-relisten"/);
  assert.doesNotMatch(returnedHtml, /data-action="write-next-line"/);
});

test("finished sentences can move freely to the previous or next sentence", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  const session = {
    ...createWriteSession(pack),
    phase: "listen",
    index: 1,
    progressIndex: 2,
    heard: false,
  };
  const html = renderWritePractice({ pack, session, words: bec.words });
  assert.match(html, /data-action="write-relisten"/);
  assert.match(html, /data-action="write-next-line"/);
  const previous = retreatWriteLine(session, pack);
  assert.equal(previous.index, 0);
  const next = advanceWriteReviewLine(session, pack);
  assert.equal(next.index, 2);
  const blocked = advanceWriteReviewLine({ ...session, index: 2, progressIndex: 2 }, pack);
  assert.equal(blocked.index, 2);
});

test("Write typing uses a wide spacious sentence layout", () => {
  const pack = packForDialogue(bec.dialogues, "001");
  const session = {
    ...createWriteSession(pack),
    phase: "type",
    typing: { target: pack.lines[0].text, index: 0, typed: "", error: false, complete: false },
  };
  const html = renderWritePractice({ pack, session, words: bec.words });
  const css = readFileSync(new URL("../site/css/app.css", import.meta.url), "utf8");
  assert.match(html, /write-stage is-focus is-typing/);
  assert.match(css, /\.write-stage\.is-typing/);
  assert.match(css, /\.write-sentence\s*\{[^}]*max-width:\s*min\(92vw,\s*1100px\)/);
  assert.match(css, /\.write-sentence\s*\{[^}]*line-height:\s*1\.8/);
});

test("confirmed unknown words are stored by date", () => {
  const saved = addWriteUnknownWords([], {
    words: ["vacancy", "make redundant"],
    date: "2027-01-02",
    dialogueId: "001",
  });
  const again = addWriteUnknownWords(saved, {
    words: ["vacancy"],
    date: "2027-01-02",
    dialogueId: "001",
  });
  assert.equal(again.length, 2);
  const grouped = groupWriteWordsByDate(again);
  assert.equal(grouped[0].date, "2027-01-02");
  assert.deepEqual(
    grouped[0].words.map((item) => item.word),
    ["make redundant", "vacancy"],
  );
  const html = renderWriteWordsByDate({ groups: grouped, date: "" });
  assert.match(html, /2027-01-02/);
  assert.match(html, /vacancy/);
  assert.match(html, /make redundant/);
});

test("dictation history also shows saved unknown words and a dated words page", () => {
  const html = renderDictationHistory({
    items: [],
    words: [{ word: "vacancy", date: "2027-01-02", dialogueId: "001" }],
  });
  assert.match(html, /Unknown words/);
  assert.match(html, /vacancy/);
  assert.match(html, /href="#\/dictation\/words"/);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /parts\[1\] === "words"/);
});

test("finishing Write schedules a same-day review", () => {
  const now = Date.parse("2027-01-02T04:00:00.000Z");
  const schedule = addWriteReview({}, "001", { now, date: "2027-01-02" });
  assert.equal(schedule["001"].stage, 0);
  assert.equal(schedule["001"].dueAt, now);
  assert.equal(schedule["001"].completedDate, "2027-01-02");
  assert.deepEqual(dueWriteReviewIds(schedule, now), ["001"]);
  assert.deepEqual(dueWriteReviewIds(schedule, now - 1), []);
});

test("a correct Write review moves through 1, 3, and 7 days, then leaves", () => {
  const now = Date.parse("2027-01-02T04:00:00.000Z");
  let schedule = addWriteReview({}, "001", { now, date: "2027-01-02" });
  schedule = applyWriteReviewResult(schedule, "001", true, now);
  assert.equal(schedule["001"].stage, 1);
  assert.equal(schedule["001"].dueAt, now + 24 * 60 * 60 * 1000);
  schedule = applyWriteReviewResult(schedule, "001", true, schedule["001"].dueAt);
  assert.equal(schedule["001"].stage, 2);
  assert.equal(schedule["001"].dueAt, now + 24 * 60 * 60 * 1000 + 3 * 24 * 60 * 60 * 1000);
  const threeDayDue = schedule["001"].dueAt;
  schedule = applyWriteReviewResult(schedule, "001", true, threeDayDue);
  assert.equal(schedule["001"].stage, 3);
  assert.equal(schedule["001"].dueAt, threeDayDue + 7 * 24 * 60 * 60 * 1000);
  schedule = applyWriteReviewResult(schedule, "001", true, schedule["001"].dueAt);
  assert.equal(schedule["001"], undefined);
});

test("a wrong Write review returns to today", () => {
  const now = Date.parse("2027-01-02T04:00:00.000Z");
  let schedule = addWriteReview({}, "002", { now, date: "2027-01-02" });
  schedule = applyWriteReviewResult(schedule, "002", true, now);
  const later = now + 2 * 24 * 60 * 60 * 1000;
  schedule = applyWriteReviewResult(schedule, "002", false, later);
  assert.equal(schedule["002"].stage, 0);
  assert.equal(schedule["002"].dueAt, later);
  assert.deepEqual(dueWriteReviewIds(schedule, later), ["002"]);
});

test("finished Write reviews are not scheduled again from completed dialogues", () => {
  assert.deepEqual(missingWriteReviewIds({}, ["001", "002"], ["001"]), ["002"]);
  assert.deepEqual(missingWriteReviewIds({ "002": { stage: 0, dueAt: 1 } }, ["001", "002"], ["001"]), []);
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  assert.match(app, /graduated/);
  assert.match(app, /reviewApplied/);
});

test("the app opens a dialogue on Write and keeps Dictation on its own route", () => {
  const app = readFileSync(new URL("../site/js/app.js", import.meta.url), "utf8");
  const sw = readFileSync(new URL("../site/sw.js", import.meta.url), "utf8");
  assert.match(app, /dialoguePracticeTab/);
  assert.match(app, /#\/dictation\/\$\{pack\.id\}\/dictation/);
  assert.match(sw, /\.\/js\/write\.js/);
  assert.match(sw, /\.\/js\/write-page\.js/);
});
