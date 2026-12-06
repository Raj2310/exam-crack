# AGENTS.md — Exam Crack

Handoff notes for any coding agent (Claude Code, Codex, Cursor, etc.) working on this repo.

## What this is

A mobile-first practice website for competitive exams. It supports several exams (each in its own data folder, see **Exams** below); today only **CTET Paper 1** (the Indian teacher eligibility exam, Classes 1–5) is live. It is open to any student: with Supabase each one signs up (email + password); without it they type a name. There is no default name.

She picks a question set, answers multiple-choice questions, and gets feedback straight away: right or wrong, the correct answer, why, the concept behind it, and a button to practise similar questions. At the end she sees a score against the exam's pass mark (CTET: 60%), a breakdown by section, and her weak concepts. Attempts are saved to Supabase when it is configured, otherwise to localStorage.

- Hosting: **GitHub Pages**, a static site with **no build step**.
- Database: **Supabase** (optional), called through its REST API with plain `fetch`, no SDK.
- Languages: **Hindi (default) and English**, toggled in the UI. English pedagogy questions stay in English in both modes, as in the real exam.
- CTET context: the next CTET is on 12–13 Dec 2026. The exam has 150 MCQs in 5 sections of 30 each: CDP, Language I, Language II, Maths, EVS. There is no negative marking. All of this is in `data/exams/ctet-p1/exam.json`, not in the code.

## Hard constraints (don't break these)

1. **No build tooling.** Plain HTML/CSS/vanilla JS plus JSON. No frameworks, bundlers or npm dependencies. It must work by dropping the files on GitHub Pages.
2. **Routes use plain hash names:** `#home`, `#history`, `#quiz-<setId>-<index>`, `#result-<attemptId>`, `#notes`, `#notes-<sectionId>`, `#login`, `#signup`, `#concepts` and `#history` (the two tabs of My progress: concept scores and past results), `#exams` (exam list), `#exam-<examId>` (switch to that exam and open home; shareable). Don't switch to `#/path` style. The app is also previewed inside claude.ai artifacts, which only pass plain `#name` hashes.
3. **No `alert()`, `confirm()` or `prompt()`.** Embedded viewers block them. Use the in-page `askConfirm()` sheet in `js/app.js`.
4. **Escape all data before inserting HTML.** Use `esc()` on every question, option, explanation and concept string. Data files may later be edited by hand.
5. **Wrap every localStorage call in try/catch.** Use `Store.local.get/set/remove`, which already does this.
6. **Set ids use only `[A-Za-z0-9_]`** (no hyphens), because the quiz route parses `quiz-<setId>-<n>`.
7. **`config.js` stays committed.** GitHub Pages needs it. It holds only the Supabase *anon/publishable* key, which is public by design. Never add the `service_role` key anywhere.
8. **Mobile first.** Tap targets are at least 44px. Test at a 390px width.

## File map

```
index.html                 shell: top bar, #app mount, #modal; loads config.js → js/storage.js → js/app.js
config.js                  window.CTET_CONFIG (name kept for compatibility): siteName, defaultLanguage ('hi'|'en'), passPercent (fallback), contactPhone, supabaseUrl, supabaseAnonKey
css/style.css              all styles (CSS variables at top)
js/storage.js              window.Store: localStorage + Supabase Auth (email/password) + REST (attempts, practice_events, offline queue/sync)
js/app.js                  the whole SPA: i18n strings (T), routing, home, quiz, feedback, results, history, practice modal
data/exams.json            list of exams: {defaultExam, exams:[{id, name{en,hi}, description{en,hi}, live}]}
data/exams/<examId>/       one folder per exam (today: ctet-p1). Everything below is per exam:
  exam.json                sections, mock pattern, marking, pass mark, languages, exam date (see Exams)
  sets/index.json          list of sets shown on home: [{id, file, title{en,hi}, description{en,hi}, count, recommended?}]
  sets/*.json              set files; sets/_template.json is a template (not listed in index.json)
  practice-pool.json       {questions:[...]} — extra questions for "Practise similar", the mock and personalised practice
  concepts.json            {conceptId: {name{en,hi}, section, note{en,hi}}}
  notes.json               revision notes, one page per section (optional: the Notes page says so if it is missing)
supabase/schema.sql        tables: attempts, practice_events, set_flags, answer_events; RLS policies; view concept_progress
tools/validate_sets.py     validates exams.json and every live exam's exam.json, sets, pool and concepts (run before every commit that touches data/)
README.md                  human setup guide (GitHub Pages, Supabase, adding sets)
```

## Exams

`data/exams.json` lists the exams; `defaultExam` is where a new visitor lands. `"live": false` shows an exam as "Coming soon" in the list. Each exam's folder holds `exam.json`:
```json
{
  "id": "ctet-p1",                                  // = folder name; [A-Za-z0-9_-]
  "name": {"en": "CTET Paper 1", "hi": "सीटेट पेपर 1"},
  "short": {"en": "CTET", "hi": "CTET"},            // used in "Above the CTET pass mark"
  "description": {"en": "...", "hi": "..."},
  "languages": ["hi", "en"], "defaultLanguage": "hi",   // one language hides the language button
  "examDate": "2026-12-12",                         // optional: countdown on home
  "passPercent": 60,
  "marking": {"correct": 1, "wrong": 0},            // wrong > 0 = negative marking; results then show marks
  "sections": [{"id": "cdp", "name": {"en": "...", "hi": "..."}}, ...],   // question/concept/notes section ids
                                                    // "onlyFor": ["hi"] on a section = only for users reading in Hindi
  "mock": {"minutes": 150, "pattern": [{"section": "cdp", "count": 30}, ...], "note": {"en": "like the real Paper 1"}}
}
```
- **Current exam:** home shows the exam the user last used, with a countdown and a **Change exam** button that opens the exam list (a sheet). The choice is kept in localStorage `ctet_exam` and, when logged in, on the account as `user_metadata.current_exam` (`Store.auth.setExam`), which wins on every device. Order: account → this device → `defaultExam`.
- Home, history, mock, personalised practice, My concepts, notes, practice and recommended sets only use the current exam's data and attempts. A result link from another exam switches to that exam.
- **Language-paper sections:** a section with `"onlyFor": ["hi"]` (CTET: `hindi`, the Hindi language paper) is left out for anyone whose language is not in that list: Smart practice/paper, drills, the full mock (its questions and minutes shrink, e.g. 120 q / 120 min), My concepts, notes, practice-similar and the fixed sets (their Hindi-paper questions are filtered out). Switching to हिंदी brings it back.
- **Old data:** attempts and runs saved before exams existed have no `exam_id` and count as `ctet-p1`. CTET keeps its old run keys (`ctet_run_<student>_<setId>`); other exams use `ctet_run_<examId>_<student>_<setId>`.
- **Add an exam:** create `data/exams/<id>/` with the files above (copy the CTET folder layout), add it to `data/exams.json`, run the validator. No code change.

## Data model

### Question (in sets and in the pool)
```json
{
  "id": "cdp01",                       // unique across ALL files of the exam (a compilation set like pyq_common may hold exact copies with the same id)
  "section": "cdp",                    // one of the exam's section ids (CTET: cdp | maths | evs | english | hindi)
  "concept": "piaget",                 // must be a key in the exam's concepts.json
  "q":       {"en": "...", "hi": "..."},
  "options": {"en": ["a","b","c","d"], "hi": ["…","…","…","…"]},   // same length in every language
  "answer":  1,                        // 0-based index of the correct option
  "explain": {"en": "...", "hi": "..."}
}
```
If `hi` is missing, the UI falls back to `en`. Current id prefixes:
- `cdp` — child development & pedagogy
- `mc` — maths content
- `mp` — maths pedagogy
- `ec` — EVS content
- `ep` — EVS pedagogy
- `en` — English pedagogy
- `x_` — extra pool items

### Set file
`{id, title{en,hi}, description{en,hi}, suggestedMinutes, questions:[...]}`. The `id` must match its entry in `index.json`, and `count` must equal the number of questions.

### Attempt (saved locally and to `attempts`)
```
id/client_id, exam_id, student, set_id, set_title, mode ('instant'|'exam'), score, total, duration_sec, created_at,
answers: [{qid, choice|null, correct, concept, section}],
concept_stats: {concept: {right, total}}, section_stats: {section: {right, total}}
```
`client_id` is unique in the database. A `409` on insert counts as already saved, which makes re-sync safe.

### Revision notes (`data/exams/<examId>/notes.json`)
```json
{
  "version": 1,
  "sections": [
    {
      "id": "cdp",                                  // cdp | maths | evs | english | hindi ([A-Za-z0-9_], used in #notes-<id>)
      "title": {"en": "...", "hi": "..."},
      "intro": {"en": "...", "hi": "..."},          // optional, one or two lines
      "blocks": [
        {
          "heading": {"en": "...", "hi": "..."},
          "points":  {"en": ["...", "..."], "hi": ["...", "..."]},   // bullet points
          "tip":     {"en": "...", "hi": "..."},    // optional one-line exam tip, shown highlighted
          "concepts": ["piaget"]                    // optional concept ids → "Practise" buttons
        }
      ]
    }
  ]
}
```
Plain text only (no HTML or Markdown); everything is rendered with `esc()`. If `hi` is missing the page falls back to `en`. The `english` section keeps English text in both fields and `hindi` keeps Hindi in both, as in the exam. Unknown concept ids are ignored.

### Recommended sets (`set_flags` table)
`{exam_id, set_id (primary key: both), recommended boolean, sort_order int|null, updated_at}`, readable by `anon` and `authenticated` (RLS select-only; the owner edits rows in the Supabase Table Editor). A row overrides the optional `"recommended": true` in `index.json`; sets without a row use the file. Recommended sets get a ⭐ tag and come first on home (by `sort_order`, then file order). `Store.setFlags()` fetches the rows and caches the last good copy (`{examId: {setId: flag}}`) in localStorage `ctet_set_flags_v2`; home redraws if they changed. Rows without `exam_id` count as `ctet-p1`.

### answer_event (`answer_events` table)
`{client_id, user_id (default auth.uid()), exam_id, question_id, concept, section, correct, mode, set_id, run_id (= attempt id, null for Practise similar), answered_at}`; RLS: own rows, insert + select.

### practice_event
`{exam_id, student, question_id, concept, correct, created_at}`

## How the app behaves

- **Home:** the current exam bar (name, countdown, Change exam) at the top; greeting in the top bar, with a profile icon at top right when logged in (its menu shows the name/email, My results and Log out; the bottom My results link only shows without login); without a database, a typed-name field. Then a mini progress bar (average, last score, test count, last 10 results as tiny bars; taps to history), then compact set cards. Each card has one row per mode (⚡ instant feedback, 📝 exam mode) with that mode's last score/date (plus best and count when more than one), "in progress" for an unfinished run, and Start / Try again / Resume / ↺ start over. Results merge this browser's attempts with Supabase rows. It also lists weak concepts from the last 10 local attempts, plus a link to history.
- **Quiz:** the in-progress run is saved in localStorage under `ctet_run_<student>_<setId>` (instant) or `..._<setId>_exam` (exam), so each mode can be resumed separately. `ctet_mode` holds the mode of the quiz being taken, so the `#quiz-` route stays mode-free. Instant runs are saved as attempts as soon as every question is answered (and on load if Finish was never tapped); exam runs only on Submit. There is a timer, a progress bar and a question palette.
  - In *instant* mode, an answer locks after one tap and the feedback panel shows the verdict, the correct answer, `explain`, and the concept note (`<details>`, open when wrong), plus a "Practise similar" button.
  - In *exam* mode, answers can be changed and there is no feedback until the test is submitted.
- **Adaptive practice (the main loop):** every answered question is an *answer event* (instant answers when tapped, exam-mode answers on Submit, "Practise similar" answers too), kept in localStorage `ctet_answer_log` (last 3000) and sent to the `answer_events` table (failed inserts wait in `ctet_answer_queue`). Older history without events (attempt answers, `ctet_practice_log`) is folded in, deduplicated by run id / question+time; skipped questions don't count.
  - *Mastery* per concept (computed in the browser, `masteryFrom` in app.js): each answer weighs `0.5^(age days / 21)`; mastery `m = (2 + Σw·correct) / (4 + Σw)` (starts at 50%), confidence `n = Σw`. Levels: New (n < 3), Weak (m < 50%), Strong (m ≥ 75% and n ≥ 5), else Improving. Shown as 0–100.
  - *Sampling* (`pickAdaptive`): concept need = `(1−m)² + 0.3/(1+n) + 0.2·staleness(days since last / 14, max 1)`; ~80% of slots drawn by need (weighted random, weight halves after each pick), 20% from Strong concepts; at most ~30% (max 4 in ≤15) per concept. Inside a concept: wrong ≥1 day ago, then unseen, then oldest-seen; questions seen in the last 3 days or in the last 2 personalised tests last.
  - *Home "For you" card* (top): Smart practice (`smart`, instant, 15 q), Smart paper (`paper`, exam mode: the exam's mock pattern scaled to ≤50 q, time scaled the same), today's focus concepts, a Weak/Improving/Strong/New bar linking to `#concepts`.
  - *My progress* page: tab Concepts (`#concepts`, from the profile menu): score per concept, weakest first or by section, with Practise (concept drill: `drill`, instant, 10 q, `run.concept`) and Notes.
  - Instant feedback and Practise similar show a chip like "Fractions 31 → 28"; instant questions in personalised tests say why they were picked (`run.reasons`). Results show "Concepts that moved" and a Next smart practice button.
  - The old daily weak-area quiz (`weak`) is gone; its saved results still display, and "Try again" opens Smart practice.
- **Exam practice card (home):** *Full mock test* (`mock`, exam mode): the exam's `mock.pattern` and `mock.minutes`, drawn from every listed set plus the practice pool, unseen questions first; a short section is topped up from the others; the clock counts down and the test is submitted automatically at 0. *Revision notes:* `#notes` / `#notes-<id>`. Ids `mock`, `smart`, `paper`, `drill`, `weak` are reserved: don't use them for set files. Generated tests keep their question ids in the run (`run.qids`) and the result page rebuilds the list from `answers[].qid`.
- **Practise similar:** a modal draws questions with the same `concept` from the practice pool, plus other sets' questions (never from the set currently being attempted). Each answer is logged with `Store.logPractice`.
- **Results:** score, marks when the exam has non-default marking, pass/fail against the exam's `passPercent`, feedback text by score band (≥80, ≥pass, ≥pass−15, lower), weakest and strongest section, section bars, weak concepts with notes and practice buttons, and a full answer review.
- **History:** Supabase rows merged with local rows (deduplicated by id). If the database is not set up, it shows local rows only.

## Storage rules (js/storage.js)

- **Login:** `Store.auth` calls `/auth/v1/signup`, `/auth/v1/token?grant_type=password|refresh_token` and `/auth/v1/logout`. The session is kept in localStorage `ctet_session` and refreshed a minute before it expires. When Supabase is configured, every route shows `#login`/`#signup` until there is a session. The display name is `user_metadata.name` from sign-up; `user_metadata.current_exam` holds the user's current exam (`PUT /auth/v1/user`).
- **Ownership:** rows get `user_id` from the database default `auth.uid()`; the site never sends it. RLS lets `authenticated` users insert/select only rows where `user_id = auth.uid()`; `anon` has no access. Local attempts carry `user_id` and are filtered by it; legacy local attempts without one are adopted by the first account that logs in on the device.

- `exam_id` is sent only for exams other than `ctet-p1` (the column defaults to `ctet-p1`), so CTET saves keep working even before the exam_id SQL is run.
- Every attempt is always written to localStorage first (`ctet_attempts`, capped at 200), then sent to Supabase if configured.
- Inserts that fail are retried by `Store.syncPending()` on the next page load. Practice events that fail go to the queue `ctet_practice_queue`.
- Headers: `apikey` always. `Authorization: Bearer <user access token>` when logged in; otherwise Bearer only if the key looks like a JWT (starts with `eyJ`). New `sb_publishable_` keys must not be sent as Bearer.

## Common tasks

**Add a new set**
Paths below are inside the exam's folder, e.g. `data/exams/ctet-p1/`.
1. Copy `sets/_template.json` to `sets/set6.json`.
2. Write the questions. Use existing concept ids where possible. Add new concepts to `concepts.json` with notes in both languages.
3. Add an entry to `sets/index.json` with the correct `count`.
4. Run `python3 tools/validate_sets.py`.
5. Check that every new concept has at least one practice question (in the pool or in another set). Otherwise "Practise similar" shows the "no more questions" message.

**Add UI text:** add the key to **both** `T.en` and `T.hi` in `js/app.js`.

**Change the database:** edit `supabase/schema.sql` so that it stays idempotent (`if not exists`, `drop policy if exists`), and update `toRow`/`fromRow` in `storage.js`.

## Testing

No test framework is set up. Test manually or with Playwright:
```bash
python3 -m http.server 8000      # then open http://localhost:8000 at a 390x844 viewport
python3 tools/validate_sets.py
node --check js/app.js && node --check js/storage.js
```
Opening `index.html` from the file system won't work, because `fetch` of the JSON files is blocked.

To smoke-test Supabase without a real project, intercept `https://<fake>.supabase.co/**` in Playwright and override `config.js`. This was the approach used during development.

Check these flows:
- start a set, answer one wrong, see the feedback, open "Practise similar", answer, close
- finish all questions and reach the results page
- switch language on the results page
- in exam mode, submit with unanswered questions (the in-page confirm should appear)
- open history and the home screen afterwards
- confirm there are no console errors

## Content notes

- The questions are original practice items written around high-frequency CTET topics from the 2021–2026 exam analyses. They are not copies of official papers.
- Topic priority, by how many of the last 7 sessions asked them:
  - **Child Development:** Vygotsky, inclusion and learning disabilities, Piaget, development principles, Kohlberg
  - **Maths:** geometry/symmetry, patterns, measurement, data handling
  - **EVS:** maps/states, animals, art/culture
  - **Trending:** assertion–reason items, assessment, ratio
- Hindi uses standard CTET terms, for example समीपस्थ विकास का क्षेत्र, आत्मसातीकरण, समायोजन, रचनात्मक आकलन.

## Known gaps / next ideas

- Explanations say why the correct option is right, not why each wrong option is wrong. A possible addition is `explainOptions: {en:[], hi:[]}` per question, rendered when that option is chosen.
- Login is email + password via Supabase Auth REST (no SDK), only when Supabase is configured; without it the site falls back to a typed name. Password reset is manual: the login page's "Contact us" sheet shows `contactPhone` (tel: and WhatsApp links). "Confirm email" must be off in Supabase.
- There are no assertion–reason items in Set 1 or Set 2 yet. A larger Hindi bank with them exists outside this repo and could become Set 3.
- No admin page. Results are viewed in the Supabase Table Editor (`attempts`, `concept_progress`).
- Possible additions: a PWA manifest for an installable icon, a set timer with auto-submit in exam mode, and spaced repetition of wrongly answered questions.
