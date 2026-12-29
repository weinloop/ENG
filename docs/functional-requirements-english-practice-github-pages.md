# Functional Requirements: English Practice Site for GitHub Pages

| Item | Detail |
|---|---|
| Document version | v1.0 |
| Date | 2026-12-29 |
| Source document | [功能需求文档-英语学习网站](./功能需求文档-英语学习网站.md) |
| Product | A static English practice site with Listening and Vocabulary |
| Hosting target | GitHub Pages |
| Account model | No login, no registration, no user account |
| Language rule | Every screen, instruction, hint, and explanation is in English |
| Content status | Word lists and topics will be supplied later. This document defines how that content becomes quizzes and dictation |

---

## 1. Purpose

This document rewrites the earlier English learning requirements for a site that:

1. Lets a learner start practice immediately, with no account.
2. Explains every action, result, and setting in English.
3. Runs entirely as static files on GitHub Pages.
4. Keeps progress, settings, and recently used lesson data in the browser.
5. Turns a later word list and topic list into vocabulary quizzes and dictation exercises.

The site keeps the two practice loops from the source document:

- **Listening:** hear a sentence, type what you hear, check it, and correct it.
- **Vocabulary:** choose the missing word in a short context, then read the meaning and hear the pronunciation.

The site does not copy Daily Dictation lessons, audio, translations, or question banks. All practice content must be original or otherwise licensed for this site.

---

## 2. Scope changes from the source document

| Source requirement | Decision in this document |
|---|---|
| Login, registration, paid courses, admin users | Removed. There is no account system. |
| Progress saved only after login | Progress is saved in the browser for every visitor. |
| Chinese translation as a first-release feature | Removed. Meanings and explanations are in English. |
| Server-side answer checking | Replaced by in-browser checking. GitHub Pages cannot hide answers from a determined visitor. |
| Comments, notes synced to an account, paid unlocks | Out of scope. |
| Admin backend | Out of scope. Content is updated by publishing a new static build. |

---

## 3. Product goals

A visitor should be able to:

1. Open the home page and choose Listening or Vocabulary.
2. Complete a dictation sentence and see whether the answer is correct.
3. Complete a vocabulary question and see the English meaning of each option.
4. Leave the site and return later on the same browser, then continue from the last unfinished sentence or question.
5. Keep practicing a lesson that was already opened, even if the network drops after that lesson was cached.

The home page keeps two primary entries:

| Entry | Title | Supporting line | Destination |
|---|---|---|---|
| Listening | Listening | Listen and type what you hear | Topic list |
| Vocabulary | Vocabulary | Learn useful words through examples | Level selection |

---

## 4. Users and storage

| Role | What they can do |
|---|---|
| Visitor | Browse topics, complete dictation and vocabulary practice, hear pronunciation, and keep local progress. |
| Publisher | Add or replace content files, rebuild the site, and publish it to GitHub Pages. There is no in-site admin screen. |

There is no guest-versus-member split. Every visitor has the same features. Progress lives on that browser and that device only. Clearing site data removes progress.

---

## 5. Information architecture

```text
Home
├── Listening
│   ├── Topic list
│   ├── Lesson list for one topic
│   └── Lesson practice
│       ├── Dictation
│       └── Full text
├── Vocabulary
│   ├── Level selection
│   ├── Practice settings
│   └── Fill-in quiz
└── Local progress and settings
    Stored in the browser, with no account page required
```

Suggested routes, written so they work on a GitHub Pages project site:

| Route | Page |
|---|---|
| `/` | Home |
| `/listening/` | Topic list |
| `/listening/:topicId/` | Lesson list |
| `/listening/:topicId/:lessonId/` | Dictation and full-text practice |
| `/vocabulary/` | Level selection |
| `/vocabulary/practice/` | Vocabulary quiz |
| `/settings/` | Practice settings and local data controls |

If the published site lives under a repository path such as `/ENG/`, every route and asset URL must include that base path. Direct visits and refreshes on a nested route must still open the app. The published output must include the GitHub Pages fallback needed for that, such as a `404.html` that returns the visitor to the app shell.

---

## 6. Language and explanation rules

| ID | Requirement | Priority |
|---|---|---|
| FR-LANG-001 | The interface language is English. Navigation, buttons, errors, empty states, and settings labels are English. | P0 |
| FR-LANG-002 | After a dictation sentence is completed, the site shows an English explanation of the sentence: the full sentence, a short meaning, and any word the learner is likely to miss. | P0 |
| FR-LANG-003 | After a vocabulary answer is checked, the site shows an English definition for the correct word and for each option. | P0 |
| FR-LANG-004 | Hints stay in English. A partial dictation hint may reveal matched words and hide unmatched words. | P0 |
| FR-LANG-005 | The site does not offer a translation-language picker in the first release. | P0 |
| FR-LANG-006 | Content authors write explanations in plain English suitable for the lesson level. | P0 |

Example of an English explanation after a correct dictation sentence:

```text
Sentence: The train leaves at six.
Meaning: The train departs at 6:00.
Watch: leaves, six
```

---

## 7. Global requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-G-001 | The header provides Listening, Vocabulary, and Settings. It does not provide Login or Sign up. | P0 |
| FR-G-002 | The first visit may show a short English notice: progress is saved on this browser only. The visitor can dismiss it. | P1 |
| FR-G-003 | The layout works on desktop and mobile. Dictation input, playback controls, and answer buttons are usable by touch. | P0 |
| FR-G-004 | Lessons and vocabulary items use CEFR levels: A1, A2, B1, B2, C1, C2. | P0 |
| FR-G-005 | Each listening lesson shows its vocabulary level. | P0 |
| FR-G-006 | Vocabulary practice starts from a chosen level, A1 through C2. | P0 |
| FR-G-007 | Settings can switch a light or dark theme. The choice is stored locally. | P2 |
| FR-G-008 | If a content file fails to load, the page shows an English error and a Retry action. | P0 |
| FR-G-009 | If the word list or topic list has not been published yet, Listening and Vocabulary show an English empty state that says practice content is not available yet. The rest of the site still loads. | P0 |

---

## 8. Listening

### 8.1 Topic list

| ID | Requirement | Priority |
|---|---|---|
| FR-L-001 | Show topic cards with name, level range, lesson count, and a one-sentence English description. | P0 |
| FR-L-002 | Selecting a topic opens that topic's lesson list. | P0 |
| FR-L-003 | A topic with no published lessons shows an English empty state. | P0 |

The first content release uses the topics the publisher supplies later. Until those topics arrive, the topic list stays empty and the site does not invent lesson text.

### 8.2 Lesson list

| ID | Requirement | Priority |
|---|---|---|
| FR-L-010 | Lessons are grouped in sections. Each section can expand and collapse. | P0 |
| FR-L-011 | Each lesson shows order, title, sentence count, vocabulary level, and local completion state. | P0 |
| FR-L-012 | The list can be searched by title. | P1 |
| FR-L-013 | The list can be filtered by level. Search and level filter work together. | P1 |
| FR-L-014 | Selecting a lesson opens the practice page. | P0 |

### 8.3 Dictation page

A lesson is a sequence of sentences. The learner completes them one at a time.

| ID | Requirement | Priority |
|---|---|---|
| FR-L-020 | Show a breadcrumb: Listening / topic / lesson. | P1 |
| FR-L-021 | Show the lesson title and vocabulary level. | P0 |
| FR-L-022 | Provide two tabs: Dictation and Full text. | P0 |
| FR-L-023 | Show sentence progress, such as `1 / 12`, with Previous and Next. | P0 |
| FR-L-024 | Allow jumping to a sentence by number. | P1 |
| FR-L-030 | The current sentence can be played. Moving to the next sentence starts that sentence automatically. | P0 |
| FR-L-031 | Provide play/pause, a progress bar, and current time and duration. | P0 |
| FR-L-032 | Provide playback speeds of at least 0.5x, 0.75x, 1x, 1.25x, and 1.5x. | P0 |
| FR-L-033 | Provide Replay for the current sentence. | P0 |
| FR-L-034 | Optional auto-replay can be set from 0 to 10 times. | P1 |
| FR-L-035 | The gap between auto-replays can be set from 0.5 to 3.0 seconds. | P1 |
| FR-L-040 | Provide a multiline input with the placeholder `Type what you hear`. | P0 |
| FR-L-041 | Provide Check. Checking marks the answer correct or incorrect in the browser. | P0 |
| FR-L-042 | A correct answer locks the input, shows the completed state, and allows the next sentence. | P0 |
| FR-L-043 | An incorrect answer says the sentence is not correct yet and shows a partial hint. Matched words stay visible. Unmatched words are hidden. | P0 |
| FR-L-044 | After an incorrect check, the learner can edit the answer and check again. | P0 |
| FR-L-045 | Show full answer reveals the correct sentence and marks the differences. | P0 |
| FR-L-046 | A setting controls whether the partial hint appears immediately after an incorrect check. The default is on. | P1 |
| FR-L-047 | Skip reveals the correct sentence and marks the sentence complete. | P0 |
| FR-L-048 | Checking ignores letter case, leading and trailing spaces, repeated spaces, and ending punctuation. Spelling of each word must be correct. | P0 |
| FR-L-049 | After a sentence is completed, the page asks the learner to read the sentence aloud. | P1 |
| FR-L-050 | After completion, show the English meaning of the sentence. | P0 |
| FR-L-051 | Split the correct sentence into words. Selecting a word plays its pronunciation. | P1 |
| FR-L-052 | The learner can save a short English note for the sentence. The note stays in local storage. | P2 |
| FR-L-060 | Provide a dictation settings panel. | P1 |
| FR-L-061 | Replay can use a shortcut. The default shortcut is Control. | P1 |
| FR-L-062 | Play and pause can use a shortcut. | P1 |

### 8.4 Full-text mode

| ID | Requirement | Priority |
|---|---|---|
| FR-L-070 | Play the full lesson audio and show duration and progress. | P0 |
| FR-L-071 | List every sentence. Highlight the sentence currently playing. | P0 |
| FR-L-072 | Selecting a sentence plays that sentence. | P0 |
| FR-L-073 | The full lesson can loop. | P1 |
| FR-L-074 | The sentence list can scroll automatically to the current sentence. | P1 |
| FR-L-075 | Each sentence can show its English meaning under the English text. | P1 |
| FR-L-076 | Space toggles play and pause. Arrow keys move between sentences. | P1 |

### 8.5 Lesson extras and progress

| ID | Requirement | Priority |
|---|---|---|
| FR-L-080 | The bottom of the lesson can expand the full lesson audio and the plain transcript. | P1 |
| FR-L-081 | Provide a Next lesson link when another lesson exists in the topic. | P1 |
| FR-L-100 | Save completed sentence count, current sentence, and completion state in the browser. | P0 |
| FR-L-101 | Reopening a lesson continues from the last unfinished sentence. | P0 |
| FR-L-102 | Record active practice time. Pause the timer when the page is hidden or idle. | P1 |

Video lessons are out of the first GitHub Pages release. Audio dictation is the required listening format.

---

## 9. Vocabulary

### 9.1 Level selection

| ID | Requirement | Priority |
|---|---|---|
| FR-V-001 | Vocabulary starts by choosing one level from A1 to C2. | P0 |
| FR-V-002 | Each level shows how many published questions it contains. | P1 |
| FR-V-003 | The page explains in English that later questions can become easier or harder from the answers. | P1 |
| FR-V-004 | The learner can return to settings and change the level. | P1 |

A level with no published questions shows an English empty state and does not start a quiz.

### 9.2 Practice settings

| ID | Requirement | Priority |
|---|---|---|
| FR-V-010 | The learner can choose American or British pronunciation. | P1 |
| FR-V-011 | Auto-play pronunciation can be turned on or off. The default is on. | P1 |
| FR-V-012 | Auto-check can be turned on or off. The default is off. When it is off, the learner selects an option and then presses Check. | P0 |
| FR-V-013 | Settings are stored in the browser and reused on the next visit. | P0 |

### 9.3 Question form

| ID | Requirement | Priority |
|---|---|---|
| FR-V-020 | Each question shows a short English context with one blank. | P0 |
| FR-V-021 | The context may be one sentence or a two-line dialogue. | P0 |
| FR-V-022 | Each question has 4 options and 1 correct answer. | P0 |
| FR-V-023 | Distractors should be close in part of speech to the correct word. | P0 |
| FR-V-024 | Not sure reveals the correct answer and opens the explanation. | P0 |

Example structure, not a required content item:

```text
Stem: Mom poured the hot soup into a big ______ and gave me a spoon.
Options: glass / box / plate / bowl
Answer: bowl
Definition: a deep round dish used for food such as soup
```

### 9.4 Answer feedback

| ID | Requirement | Priority |
|---|---|---|
| FR-V-030 | A selected option shows a selected state and a pronunciation control. | P0 |
| FR-V-031 | When auto-check is off, show Check. | P0 |
| FR-V-032 | A correct answer marks the chosen option as correct. | P0 |
| FR-V-033 | An incorrect answer marks the chosen option as incorrect and also marks the correct option. | P0 |
| FR-V-034 | After checking, fill the blank with the correct word. | P0 |
| FR-V-035 | After checking, show an English explanation of the full sentence. | P0 |
| FR-V-036 | After checking, the full sentence can be played. | P1 |
| FR-V-037 | Each option can expand to an English definition. | P0 |
| FR-V-038 | Each option can play its pronunciation. | P1 |
| FR-V-039 | Provide Next question. | P0 |
| FR-V-040 | Provide Review later. The question is added to the local review list. | P1 |

### 9.5 Difficulty and review

| ID | Requirement | Priority |
|---|---|---|
| FR-V-050 | After 5 correct answers in a row, raise the level by one step, up to C2. | P1 |
| FR-V-051 | After 3 incorrect answers in a row, lower the level by one step, down to A1. | P1 |
| FR-V-052 | Not sure counts as incorrect for difficulty changes. | P1 |
| FR-V-053 | Show the current level when it changes. | P2 |
| FR-V-054 | Avoid repeating the same question in the current session when unused questions remain. | P1 |
| FR-V-060 | Review later stores the question in the local review list. | P1 |
| FR-V-061 | An incorrect answer or Not sure also adds the question to the local review list. | P1 |
| FR-V-062 | A review question can return after 1 day, then 3 days, then 7 days. | P2 |
| FR-V-063 | Review uses the same browser storage as the rest of progress. | P0 |

---

## 10. Content intake and generation

The publisher will later provide:

1. An English word list.
2. A topic list.

The site build turns those inputs into vocabulary quizzes and dictation lessons. The first release of the site must be able to load the generated files. It does not need to generate new lessons in the browser.

### 10.1 Word list record

Each word entry needs at least:

| Field | Meaning |
|---|---|
| id | Stable word identifier |
| word | The English word or phrase |
| level | CEFR level |
| partOfSpeech | Part of speech |
| definition | English definition |
| example | An English sentence that uses the word |
| topicIds | Topics this word belongs to |
| audio | Optional pronunciation file. If absent, the site may use the browser voice |

### 10.2 Topic record

Each topic needs at least:

| Field | Meaning |
|---|---|
| id | Stable topic identifier |
| title | English topic name |
| description | One English sentence |
| levelMin / levelMax | Level range |
| lessonPrompts | Short English situations used to build dictation lessons |

### 10.3 Vocabulary quiz generation

| ID | Requirement | Priority |
|---|---|---|
| FR-C-001 | Each published word with an example sentence can become one fill-in question. | P0 |
| FR-C-002 | The blank replaces the target word in the example sentence. | P0 |
| FR-C-003 | The question has 4 options: the target word and 3 distractors. | P0 |
| FR-C-004 | Distractors come from the same level when possible, and share the target word's part of speech when possible. | P0 |
| FR-C-005 | A word with no example sentence is not published as a quiz question. The build report lists it. | P0 |
| FR-C-006 | Each option stores the English definition used after checking. | P0 |
| FR-C-007 | Generated questions are written to static JSON and published with the site. | P0 |

### 10.4 Dictation generation

| ID | Requirement | Priority |
|---|---|---|
| FR-C-010 | Each topic produces one or more dictation lessons. | P0 |
| FR-C-011 | A lesson contains 8 to 12 sentences unless the publisher sets another length. | P1 |
| FR-C-012 | Lesson sentences use words from the supplied word list and stay inside the topic and level range. | P0 |
| FR-C-013 | Each sentence stores the correct English text, an English meaning, and a sentence audio file or a speech fallback flag. | P0 |
| FR-C-014 | A lesson stores title, level, topic, sentence count, and section. | P0 |
| FR-C-015 | Generated lessons are written to static JSON and published with the site. | P0 |
| FR-C-016 | The build fails if a published lesson has a sentence with no correct text. | P0 |

### 10.5 Audio

| ID | Requirement | Priority |
|---|---|---|
| FR-C-020 | Prefer a prepared audio file for each dictation sentence and for word pronunciation. | P0 |
| FR-C-021 | If a prepared file is missing, the site may speak the English text with the browser speech engine and label the audio as a device voice. | P1 |
| FR-C-022 | Audio files are static assets. They are not generated by a server at request time. | P0 |

### 10.6 Content update

| ID | Requirement | Priority |
|---|---|---|
| FR-C-030 | Every published content pack has a version string. | P0 |
| FR-C-031 | When the version changes, the site loads the new content files and keeps local progress that still matches existing lesson and question identifiers. | P0 |
| FR-C-032 | Progress for a removed lesson or question is ignored and does not break the page. | P0 |

---

## 11. GitHub Pages deployment

| ID | Requirement | Priority |
|---|---|---|
| FR-D-001 | The published site is a set of static files: HTML, CSS, JavaScript, JSON, audio, and icons. | P0 |
| FR-D-002 | The site does not require a database, login service, or application server. | P0 |
| FR-D-003 | The build output can be published from a GitHub Pages branch or from a Pages deployment action. | P0 |
| FR-D-004 | Asset paths work for both a user site and a project site under a repository name. | P0 |
| FR-D-005 | Refreshing a nested route does not show a raw GitHub 404 as the only outcome. | P0 |
| FR-D-006 | The repository does not publish source word lists that are not meant to be public, unless the publisher chooses to include them. Generated practice files are public because GitHub Pages serves public files. | P1 |
| FR-D-007 | A content or code change becomes visible only after a new publish. | P0 |

GitHub Pages serves files to anyone who has the URL. Practice answers can be read from the published JSON. The product requirement is to avoid showing the answer in the page before the learner checks, skips, or asks to see it. The requirement is not to make the answer secret.

---

## 12. Caching

Caching is required because GitHub Pages has no application server, and because practice should continue after a lesson has already been opened.

### 12.1 What must be cached

| Cache | Contents | Storage | Priority |
|---|---|---|---|
| App shell | HTML, CSS, JavaScript, icons | Cache Storage, managed by a service worker | P0 |
| Content index | Topic list, lesson list, vocabulary index, content version | Cache Storage | P0 |
| Opened lesson | Lesson JSON and the audio files for sentences the learner has opened | Cache Storage | P0 |
| Opened vocabulary | Question JSON for the current level | Cache Storage | P0 |
| Settings | Level, accent, auto-play, auto-check, theme, hint setting | Local storage | P0 |
| Progress | Listening position, completed sentences, vocabulary history, review list, notes, practice time | IndexedDB | P0 |

### 12.2 Cache behavior

| ID | Requirement | Priority |
|---|---|---|
| FR-K-001 | On the first successful visit, the service worker caches the app shell. | P0 |
| FR-K-002 | Opening a topic caches that topic's lesson list. | P0 |
| FR-K-003 | Opening a lesson caches the lesson JSON. Playing a sentence caches that sentence audio. | P0 |
| FR-K-004 | Starting a vocabulary level caches that level's question file. | P0 |
| FR-K-005 | If the network is unavailable and the requested lesson or question file is cached, practice continues from the cache. | P0 |
| FR-K-006 | If the network is unavailable and the requested file is not cached, the page shows an English message that says the lesson is not available offline yet. | P0 |
| FR-K-007 | The service worker checks the content version. A new version replaces cached content files after the new files download successfully. | P0 |
| FR-K-008 | App shell updates do not delete IndexedDB progress. | P0 |
| FR-K-009 | Cache names include the content version or app version so old files can be removed. | P0 |
| FR-K-010 | Audio cache has a size limit. When the limit is reached, the least recently used sentence audio is removed first. Lesson JSON and progress are kept. | P1 |
| FR-K-011 | Settings includes Clear local progress and Clear cached lessons. Each action asks for confirmation in English. | P1 |
| FR-K-012 | The site shows a small English status when it is using cached content because the network request failed. | P1 |
| FR-K-013 | Caching does not store anything on a remote server. | P0 |

### 12.3 What is not cached as a substitute for publishing

The cache is a copy of files already published. It does not create new quizzes or new dictation lessons. New word lists and topics appear only after the publisher generates content and publishes the site again.

---

## 13. Core flows

### 13.1 Dictation

```text
Open Listening
  -> Choose a topic
  -> Choose a lesson
  -> Load lesson JSON, from network or cache
  -> Play sentence 1
  -> Type the sentence
  -> Check
      -> Correct: show the English meaning, then continue
      -> Incorrect: show a partial hint, then allow edit, full answer, or skip
  -> Save progress locally
  -> Finish the lesson or open the next lesson
```

### 13.2 Vocabulary

```text
Open Vocabulary
  -> Choose a level
  -> Confirm pronunciation and checking settings
  -> Load questions, from network or cache
  -> Choose an option or Not sure
  -> Check
  -> Show correctness, English definitions, and pronunciation
  -> Save the result locally
  -> Next question
  -> Adjust level after a streak of correct or incorrect answers
```

### 13.3 Return visit

```text
Open the site
  -> Load the app shell from cache when available
  -> Read local settings and progress
  -> Listening resumes at the last unfinished sentence
  -> Vocabulary resumes at the saved level and settings
```

---

## 14. Non-functional requirements

| ID | Requirement | Priority |
|---|---|---|
| NFR-001 | After Play is pressed, audio starts promptly. While audio is loading, show an English loading state. | P0 |
| NFR-002 | Checking an answer updates the page immediately, with no full page reload. | P0 |
| NFR-003 | The visible page does not show the correct answer before Check, Skip, Not sure, or Show full answer. | P0 |
| NFR-004 | Desktop and mobile browsers can complete dictation and vocabulary practice. | P0 |
| NFR-005 | Refreshing the page restores local progress for the current lesson or quiz. | P0 |
| NFR-006 | Published text and audio must be original or licensed for this site. | P0 |
| NFR-007 | The site remains usable when third-party fonts or analytics are blocked. | P1 |
| NFR-008 | Local storage failure, such as a blocked private window, does not stop practice. The page explains in English that progress will not be saved. | P1 |

---

## 15. Acceptance criteria

### 15.1 Listening

1. A visitor can open Listening, open a published lesson, and complete 3 dictation sentences with no login.
2. A correct sentence is accepted and the next sentence becomes available.
3. An incorrect sentence is rejected and a partial hint appears.
4. Show full answer displays the correct sentence and the differences.
5. Skip displays the correct sentence.
6. Full text can play the lesson and list every sentence.
7. After completing some sentences, a refresh returns the visitor to the unfinished sentence on the same browser.
8. After a lesson has been opened once, the same lesson can be reopened from cache when the network request fails.

### 15.2 Vocabulary

1. A visitor can choose A1 and see the first published question, or an English empty state if no questions are published.
2. A correct checked answer marks the correct option and shows the English definition.
3. An incorrect checked answer marks both the chosen option and the correct option.
4. Not sure shows the correct answer and the explanation.
5. When auto-check is off, the result appears only after Check.
6. Review later adds the question to the local review list.

### 15.3 Hosting and language

1. The published GitHub Pages URL opens the home page.
2. A nested practice URL still opens the practice page after refresh.
3. No page asks the visitor to log in.
4. Visible instructions, errors, hints, and explanations are in English.
5. Settings can clear local progress after an English confirmation.

---

## 16. Release plan

### Release 1: practice without an account

- Home page with Listening and Vocabulary
- Topic list, lesson list, audio dictation, checking, skip, and full text
- Vocabulary level selection, four-option questions, checking, and English definitions
- Local progress, settings, and service-worker caching
- GitHub Pages publish path, including nested-route refresh
- Empty states for content that has not been supplied yet

### Release 2: fuller practice controls

- Playback speed, auto-replay, and keyboard shortcuts
- Word pronunciation and full-sentence audio
- Search and level filter
- Vocabulary difficulty changes and review list
- Browser speech fallback when an audio file is missing

### Release 3: local study extras

- Sentence notes
- Practice time
- Dark theme
- Larger offline cache for recently opened topics

Accounts, payments, comments, video lessons, and an admin backend stay out of scope unless a later document adds a server.

---

## 17. Decisions already made

1. The site has no login.
2. The site language for instructions and explanations is English.
3. Progress is stored in the browser.
4. GitHub Pages is the deployment target, so the app is static.
5. Answers are checked in the browser.
6. Word lists and topics will be supplied later and compiled into static quiz and dictation files.
7. Chinese translation is not part of this release.

## 18. Inputs still needed before content generation

These inputs do not block writing the site shell. They do block publishing real quizzes and dictation lessons.

1. The English word list, with level, part of speech, definition, and example sentence for each word.
2. The topic list, with level range and short lesson situations.
3. Whether dictation audio will be prepared as files, or whether the first content drop will use the browser voice.
4. The GitHub repository name, so the Pages base path can be set.
