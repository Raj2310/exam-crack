# CTET Practice

A small, mobile-friendly practice website for CTET Paper 1. It is for anyone preparing for CTET: with Supabase connected, each student signs up with email and password; without it, they type their name on the home screen.

- **Question sets:** Set 1 and Set 2, with 25 must-do questions each, covering every section. The questions were chosen using the 2021–2026 topic analysis.
- **Instant feedback:** the moment you tap an option, the site shows right or wrong, the correct answer, why, and the concept behind it.
- **Practise similar questions:** opens more questions on the same concept, drawn from an 84-question practice pool.
- **Exam mode:** answer everything first, like the real test, and get feedback at the end.
- **Results:** score against the 60% pass mark, a bar for each section, weak concepts with short notes, and a review of every answer.
- **Hindi / English:** switch with one tap. The English pedagogy questions stay in English, as they do in the exam.
- **Saving results:** results are always kept in the browser. If you connect Supabase (a free database), they are also saved there, so you can see them from anywhere.

There is no build step: it's plain HTML, CSS and JavaScript plus JSON files.

```
index.html, config.js        page + settings (student name, database keys)
css/style.css, js/*.js       the app
data/sets/index.json         list of sets shown on the home screen
data/sets/set1.json, set2.json
data/practice-pool.json      extra questions used by "Practise similar questions"
data/concepts.json           concept names + short notes (Hindi/English)
supabase/schema.sql          database tables
tools/validate_sets.py       checks your JSON before you publish
```

## 1. Put it on GitHub Pages

1. Create a new repository on GitHub, for example `ctet-practice`.
2. Upload every file in this folder, keeping the folder structure. You can drag and drop on github.com, or use git:
   ```bash
   git init && git add . && git commit -m "CTET practice site"
   git branch -M main
   git remote add origin https://github.com/<you>/ctet-practice.git
   git push -u origin main
   ```
3. In the repository, go to **Settings → Pages → Build and deployment → Deploy from a branch**. Choose `main` and `/ (root)`, then click Save.
4. After a minute or two, the site will be live at `https://<you>.github.io/ctet-practice/`. Open it on the phone and use **Add to Home Screen** so it behaves like an app.

> Opening `index.html` by double-clicking won't load the questions, because browsers block reading local JSON files. To test on your computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

## 2. Connect the database (optional, about 5 minutes)

Without a database, results stay in the phone's browser only. With Supabase, every attempt is also stored online, where you can look at it later.

1. Create a free project at https://supabase.com.
2. Open **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and click **Run**.
3. Go to **Project Settings → API** and copy the **Project URL** and the **anon / publishable key**.
4. Put them into `config.js`:
   ```js
   supabaseUrl: "https://xxxx.supabase.co",
   supabaseAnonKey: "eyJ...or sb_publishable_..."
   ```
5. Turn on simple sign-up: **Authentication → Sign In / Providers → Email**. Keep **Email** enabled and switch **Confirm email** OFF, then Save. (With it on, new students can't log in until they click a link in an email, and Supabase's built-in email only sends a few per hour.)
6. Commit and push. The site now opens on a **Log in / Sign up** page (email + password). The home screen will stop showing "Database not connected".

**Login and passwords:** students sign up with their name, email and a password (at least 6 characters). Each student sees only their own results. There is no "reset password" email: the login page has a **Contact us** button with the phone number from `contactPhone` in `config.js`. To reset someone's password, open **Authentication → Users**, find their email, and use the menu on that row (for example "Send password recovery", or delete the user so they can sign up again). Results saved in the browser before login existed move into the first account that logs in on that phone.

**Where to see the data:** Supabase → **Table Editor**.
- `attempts` has one row per test: score, time taken, and every answer.
- `practice_events` has one row per similar question practised.
- `concept_progress` is a ready-made view showing each student's accuracy per concept.

If the phone is offline, the attempt is kept in the browser and sent to the database the next time the site opens.

**Privacy note:** the anon key is public by design, but Row Level Security in `schema.sql` lets each logged-in student read and add only their own rows. Visitors who are not logged in can't read anything. Old rows saved before login (empty `user_id`) are visible only to you in the Table Editor; the end of `schema.sql` shows how to give them to an account.

## 3. Add a new set (Set 3, Set 4, …)

1. Copy `data/sets/_template.json` to `data/sets/set3.json` and fill in the questions. For each question:
   - `id`: unique across all files, e.g. `s3_01`. Set ids like `set3` should use only letters, digits and `_` (no hyphens).
   - `section`: one of `cdp`, `maths`, `evs`, `english`, `hindi`
   - `concept`: a key from `data/concepts.json`, e.g. `piaget`, `m_errors`, `evs_geo`. This drives the concept note and "Practise similar questions". To add a new concept, add a new key to `concepts.json`.
   - `q`, `options`, `explain`: give `en`, and `hi` if you have it. If `hi` is missing, English is shown.
   - `answer`: the **0-based** index of the right option, so `0` means the first option.
2. Add the set to `data/sets/index.json`:
   ```json
   {"id": "set3", "file": "set3.json", "title": {"en": "Set 3", "hi": "सेट 3"},
    "description": {"en": "…", "hi": "…"}, "count": 25}
   ```
3. Run `python3 tools/validate_sets.py`. It catches wrong answer indexes, missing concepts and duplicate ids.
4. Commit and push. The new set appears on the home screen.

You can also add more questions to `data/practice-pool.json` to give "Practise similar questions" more material.

## Notes

- Progress is saved as you go, so a half-finished set can be resumed.
- Weak concepts on the home screen come from the last 10 attempts on that device.
