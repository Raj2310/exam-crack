# Exam Crack

A free, mobile-friendly practice website for competitive exams. It can hold several exams; today it has **CTET Paper 1** (Classes 1–5), with practice sets, real past papers, a full mock test, revision notes and practice that adapts to each student's weak concepts. It is open to everyone: with Supabase connected, each student signs up with email and password; without it, they type their name on the home screen.

There is no build step: it's plain HTML, CSS and JavaScript plus JSON files, hosted on GitHub Pages.

## What the site can do

### Exams and language
- **Several exams:** each exam lives in its own folder under `data/exams/`. Home opens on the exam the student used last, and **Change exam** switches. An exam can be listed as "Coming soon" while its content is written. Today: CTET Paper 1.
- **Exam bar:** the exam's name and a countdown to the exam date.
- **Hindi / English:** one tap switches the whole site. English pedagogy questions stay in English, as in the real exam. Students reading in English don't get the Hindi language section.

### Practice sets
- **Sample exam (most common questions):** 150 real past-paper questions, picked because they or very similar ones came up most often across recent CTET papers.
- **Sets 1–5:** 25 must-do questions each, covering every section, built around the most-asked topics of 2021–2026.
- **Real past papers:** the actual CTET Paper 1 questions from Dec 2024, 07 Feb 2026, 08 Feb 2026 and 01 Mar 2026, as one set per subject (Child Development, Maths, EVS, Language pedagogy), with answers checked against the official CBSE keys.
- **Two ways to take every set:** ⚡ *instant feedback* (right or wrong, the correct answer, why, and the concept note straight after each tap) or 📝 *exam mode* (change answers freely, feedback only after Submit). Each set card shows each mode's last score, best score and attempt count, and lets you Start, Try again, Resume a half-finished run or start over.
- **Recommended sets:** sets marked recommended get a ⭐ tag and come first. The owner can change the picks and their order from the database (`set_flags` table) without touching the code.
- **Practise similar questions:** from any question, open more questions on the same concept, drawn from a practice pool and the other sets.

### Personalised practice ("For you")
- The site tracks every answer and works out a **mastery score for each concept** (recent answers count more). Each concept is shown as New, Weak, Improving or Strong.
- **Smart practice:** 15 questions picked mostly from the concepts that need work, with some review of strong ones, so the same few questions don't keep repeating. Each question says why it was picked.
- **Smart paper:** a shorter timed paper in exam mode, with the same section mix as the real exam.
- **Concept drill:** 10 questions on one chosen concept.
- After each answer and on the result page, you see how the concept's score moved (for example "Fractions 31 → 28").

### Subject-wise past-paper practice
- One row per subject (CDP, Hindi, English, Maths, EVS), built from all the real past papers on the site, with repeated questions kept once.
- Each tap gives 15 questions: never-answered first, then the ones you got wrong, then the rest. The row shows "N% right · X/Y practised", and the result page has a **Next 15 questions** button.
- Any question that came from a real paper shows a "📄 CTET <date>" chip.

### Exam practice
- **Full mock test:** 150 questions in 150 minutes, 30 per section in the real paper's order, unseen questions first. The clock counts down and the test submits itself at zero.
- **Revision notes:** a one-page summary for each section (CDP, EVS, Maths, English, Hindi) with exam tips and Practise buttons for each topic.

### Results and progress
- **Result page:** score against the exam's pass mark (CTET: 60%), feedback by score band, strongest and weakest section, a bar for each section, weak concepts with notes and practice buttons, and a review of every answer.
- **My progress:** two tabs. *Concepts* lists the score per concept (weakest first, or by section) with Practise and Notes. *Results* lists every past test.
- **Home progress bar:** average, last score, number of tests and the last 10 results at a glance.
- Progress is saved as you go, so a half-finished set can be resumed later, in each mode separately.

### Accounts and saving
- **Login:** email and password (through Supabase). Each student sees only their own results. A profile icon at the top right shows the account, My progress and Log out.
- **Forgot password:** there is no reset email. The login page has a **Contact us** button (phone and WhatsApp, number set in `config.js`), and the owner resets the account in Supabase.
- **Saving:** every result is kept in the browser first and also saved to Supabase when it is connected, so it can be seen from any device. If the phone is offline, results wait and are sent the next time the site opens.
- Results saved on a phone before login existed move into the first account that logs in there.

## Files

```
index.html, config.js        page + settings (site name, language, contact number, database keys)
css/style.css, js/*.js       the app (app.js: screens; storage.js: login, saving, database)
data/exams.json              list of exams (and the default one)
data/exams/ctet-p1/          everything for CTET Paper 1:
  exam.json                  sections, mock pattern, marking, pass mark, languages, exam date
  sets/index.json, sets/*.json   question sets shown on the home screen
  practice-pool.json         extra questions for Practise similar, the mock and personalised practice
  concepts.json              concept names + short notes (Hindi/English)
  notes.json                 revision notes
  banks.json                 subject-wise past-paper banks (generated, don't edit by hand)
supabase/schema.sql          database tables, security rules and views
tools/validate_sets.py       checks the JSON before you publish
tools/build_banks.py         rebuilds banks.json from the past-paper sets
.github/workflows/static.yml publishes the site to GitHub Pages on every push to main
AGENTS.md                    detailed notes for coding agents (data formats, rules, how each feature works)
```

## 1. Put it on GitHub Pages

1. Push this folder to a GitHub repository (branch `main`).
2. In the repository, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**. The included workflow (`.github/workflows/static.yml`) then publishes the site on every push to `main`.
3. After a minute or two the site is live at `https://<you>.github.io/<repo>/`. Open it on the phone and use **Add to Home Screen** so it behaves like an app.

> Opening `index.html` by double-clicking won't load the questions, because browsers block reading local JSON files. To test on your computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

## 2. Connect the database (optional, about 5 minutes)

Without a database, results stay in the phone's browser only and there is no login. With Supabase, students log in and every answer and test is also stored online.

1. Create a free project at https://supabase.com.
2. Open **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and click **Run**. Run it again whenever it changes; it is safe to re-run.
3. Go to **Project Settings → API** and copy the **Project URL** and the **anon / publishable key** into `config.js` (`supabaseUrl`, `supabaseAnonKey`). Never use the `service_role` key.
4. Turn on simple sign-up: **Authentication → Sign In / Providers → Email**. Keep **Email** enabled and switch **Confirm email** OFF, then Save.
5. Set `contactPhone` in `config.js` to the number students should call for password help.
6. Commit and push. The site now opens on a **Log in / Sign up** page.

**Resetting a password:** open **Authentication → Users**, find the student's email, and use the menu on that row (for example send a recovery link, or delete the user so they can sign up again).

**Where to see the data:** Supabase → **Table Editor**.
- `attempts`: one row per test, with score, time taken and every answer.
- `answer_events`: one row per answered question (used for concept mastery).
- `practice_events`: one row per Practise similar question.
- `set_flags`: which sets are recommended and in what order. Add or edit a row (`exam_id`, `set_id`, `recommended`, `sort_order`) to change the home screen; a row overrides `"recommended": true` in `index.json`.
- `concept_progress`: a ready-made view of each student's accuracy per concept.

**Privacy note:** the anon key is public by design. Row Level Security in `schema.sql` lets each logged-in student read and add only their own rows; visitors who are not logged in can read only the `set_flags` table.

## 3. Add a new set (Set 6, Set 7, …)

The paths below are inside the exam's folder, for example `data/exams/ctet-p1/`.

1. Copy `sets/_template.json` to `sets/set6.json` and fill in the questions. For each question:
   - `id`: unique across all files, e.g. `s6_01`. Exception: a compilation set such as `pyq_common.json` repeats past-paper questions as exact copies with their original ids, so progress counts them once.
   - `section`: one of the section ids in the exam's `exam.json` (CTET: `cdp`, `maths`, `evs`, `english`, `hindi`).
   - `concept`: a key from `concepts.json`, e.g. `piaget`, `m_errors`, `evs_geo`. This drives the concept note, Practise similar and the mastery scores. To add a new concept, add a new key to `concepts.json`.
   - `q`, `options`, `explain`: give `en`, and `hi` if you have it. If `hi` is missing, English is shown.
   - `answer`: the **0-based** index of the right option, so `0` means the first option.
2. Add the set to `sets/index.json`:
   ```json
   {"id": "set6", "file": "set6.json", "title": {"en": "Set 6", "hi": "सेट 6"},
    "description": {"en": "…", "hi": "…"}, "count": 25}
   ```
   Set ids use only letters, digits and `_`. Don't use the reserved ids `mock`, `smart`, `paper`, `drill`, `weak` or anything starting with `bank_`.
3. Run `python3 tools/validate_sets.py`. It catches wrong answer indexes, missing concepts and duplicate ids.
4. Commit and push. The new set appears on the home screen.

**New past paper:** add it as sets named `pyq<sitting>_<subject>`, add the sitting to `SITTINGS` in `tools/build_banks.py`, run `python3 tools/build_banks.py`, then the validator. The subject-wise practice picks it up.

You can also add questions to `practice-pool.json` to give Practise similar and personalised practice more material.

## 4. Add a new exam

1. Make a folder `data/exams/<exam-id>/` (letters, digits, `-` or `_`), with the same files as `data/exams/ctet-p1/`.
2. Write its `exam.json`: name, sections, mock test pattern (`mock.pattern` and `mock.minutes`), marking (for example `"wrong": 0.25` for negative marking), pass mark, languages and exam date.
3. Add it to `data/exams.json`. Use `"live": false` to show it as "Coming soon" while content is being written.
4. Run `python3 tools/validate_sets.py`, then commit and push. It appears in the Change exam list. No code change is needed.
