-- Exam Crack: database tables for Supabase.
-- Run this in Supabase → SQL Editor → New query → Run. Safe to run again (idempotent).
--
-- Login: the site uses Supabase Auth with email + password. Each result row belongs to
-- the account that saved it (user_id), and Row Level Security lets a logged-in user
-- read and add only their own rows. Visitors who are not logged in can't read or write anything.

-- One row per finished test (set attempt)
create table if not exists public.attempts (
  id            uuid primary key default gen_random_uuid(),
  client_id     text unique,               -- id created in the browser (prevents duplicates when re-syncing)
  created_at    timestamptz not null default now(),
  student       text not null,             -- display name (from sign-up)
  set_id        text not null,
  set_title     text,
  mode          text,                      -- 'instant' or 'exam'
  score         int  not null,
  total         int  not null,
  duration_sec  int,
  answers       jsonb,                     -- [{qid, choice, correct, concept, section}]
  concept_stats jsonb,                     -- {concept: {right, total}}
  section_stats jsonb                      -- {section: {right, total}}
);

-- One row per "practise similar" question answered
create table if not exists public.practice_events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  student     text not null,
  question_id text not null,
  concept     text,
  correct     boolean
);

-- Owner of each row. Filled in automatically from the login token, so the site never sends it.
-- Rows saved before login existed keep user_id = null: only you see them (Table Editor).
alter table public.attempts        add column if not exists user_id uuid default auth.uid() references auth.users (id) on delete cascade;
alter table public.practice_events add column if not exists user_id uuid default auth.uid() references auth.users (id) on delete cascade;

create index if not exists attempts_student_idx on public.attempts (student, created_at desc);
create index if not exists practice_student_idx on public.practice_events (student, created_at desc);
create index if not exists attempts_user_idx on public.attempts (user_id, created_at desc);
create index if not exists practice_user_idx on public.practice_events (user_id, created_at desc);

-- Table permissions for logged-in users. Newer Supabase projects don't grant these automatically,
-- and without them every save fails with "permission denied for table attempts".
-- (anon gets nothing: visitors who are not logged in can't read or write.)
grant usage on schema public to authenticated;
grant select, insert on public.attempts to authenticated;
grant select, insert on public.practice_events to authenticated;

-- Row Level Security
alter table public.attempts enable row level security;
alter table public.practice_events enable row level security;

-- Remove the old "anyone can read/insert" policies from the name-only version.
drop policy if exists "site can insert attempts" on public.attempts;
drop policy if exists "site can read attempts" on public.attempts;
drop policy if exists "site can insert practice" on public.practice_events;

drop policy if exists "users insert own attempts" on public.attempts;
create policy "users insert own attempts" on public.attempts
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "users read own attempts" on public.attempts;
create policy "users read own attempts" on public.attempts
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "users insert own practice" on public.practice_events;
create policy "users insert own practice" on public.practice_events
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "users read own practice" on public.practice_events;
create policy "users read own practice" on public.practice_events
  for select to authenticated using (user_id = auth.uid());

-- Handy view: progress by concept for each student (open it in Table Editor or query it).
-- security_invoker makes the view follow the table's RLS, so a user only sees their own rows through it.
drop view if exists public.concept_progress;
create view public.concept_progress with (security_invoker = true) as
select a.user_id,
       a.student,
       c.key as concept,
       sum((c.value->>'right')::int)  as right_answers,
       sum((c.value->>'total')::int)  as total_answers,
       round(100.0 * sum((c.value->>'right')::int) / nullif(sum((c.value->>'total')::int), 0)) as percent
from public.attempts a, jsonb_each(a.concept_stats) c
group by a.user_id, a.student, c.key
order by a.student, percent;
grant select on public.concept_progress to authenticated;

-- Optional: give old name-only results to an account after that person signs up.
-- Replace the email and name, then run:
--   update public.attempts set user_id = (select id from auth.users where email = 'student@example.com')
--   where user_id is null and student = 'Student Name';

-- ---------------------------------------------------------------------------------------------
-- Recommended sets. One row per set you want to control (set_id = the id in data/exams/<exam>/sets/index.json;
-- exam_id, added below, says which exam).
-- recommended = true shows a "Recommended" tag and puts the set first on the home page;
-- sort_order (optional) orders the recommended sets, smallest first.
-- Change rows in Table Editor → set_flags. The site only reads this table.
create table if not exists public.set_flags (
  set_id      text primary key,
  recommended boolean not null default false,
  sort_order  int,
  updated_at  timestamptz not null default now()
);
grant usage on schema public to anon, authenticated;
grant select on public.set_flags to anon, authenticated;
alter table public.set_flags enable row level security;
drop policy if exists "anyone reads set flags" on public.set_flags;
create policy "anyone reads set flags" on public.set_flags
  for select to anon, authenticated using (true);

-- ---------------------------------------------------------------------------------------------
-- Several exams. Each row says which exam it belongs to (the folder name in data/exams/, e.g. 'ctet-p1').
-- Existing rows and the CTET pages count as 'ctet-p1' through the default, so nothing else changes.
alter table public.attempts        add column if not exists exam_id text not null default 'ctet-p1';
alter table public.practice_events add column if not exists exam_id text not null default 'ctet-p1';
alter table public.set_flags       add column if not exists exam_id text not null default 'ctet-p1';
create index if not exists attempts_user_exam_idx on public.attempts (user_id, exam_id, created_at desc);

-- The same set id may be used by two exams, so set_flags is keyed by (exam_id, set_id).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.set_flags'::regclass and contype = 'p' and array_length(conkey, 1) = 2
  ) then
    alter table public.set_flags drop constraint if exists set_flags_pkey;
    alter table public.set_flags add primary key (exam_id, set_id);
  end if;
end $$;

-- Starting picks for CTET Paper 1: the latest real paper (Feb 2026), Set 4 and Set 3. Existing rows are left alone.
insert into public.set_flags (exam_id, set_id, recommended, sort_order) values
  ('ctet-p1', 'pyq26f_cdp', true, 1), ('ctet-p1', 'pyq26f_maths', true, 2), ('ctet-p1', 'pyq26f_evs', true, 3),
  ('ctet-p1', 'set4', true, 4), ('ctet-p1', 'set3', true, 5)
on conflict (exam_id, set_id) do nothing;

-- ---------------------------------------------------------------------------------------------
-- Concept mastery: one row per answered question, in any mode (instant answers as they are tapped,
-- exam-mode answers on Submit, "Practise similar" answers too). The site computes each user's mastery
-- per concept from these rows in the browser, so there is no mastery table to keep in step.
create table if not exists public.answer_events (
  id          bigint generated always as identity primary key,
  client_id   text unique,                -- id created in the browser (prevents duplicates when re-syncing)
  user_id     uuid default auth.uid() references auth.users (id) on delete cascade,
  exam_id     text not null default 'ctet-p1',
  question_id text not null,
  concept     text,
  section     text,
  correct     boolean not null,
  mode        text,                       -- 'instant' or 'exam'
  set_id      text,                       -- set id, or smart / paper / drill / mock / similar
  run_id      text,                       -- the attempt's id (attempts.client_id); null for "Practise similar"
  answered_at timestamptz not null default now()
);
create index if not exists answer_events_user_idx on public.answer_events (user_id, exam_id, answered_at desc);
grant select, insert on public.answer_events to authenticated;
alter table public.answer_events enable row level security;
drop policy if exists "users insert own answers" on public.answer_events;
create policy "users insert own answers" on public.answer_events
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "users read own answers" on public.answer_events;
create policy "users read own answers" on public.answer_events
  for select to authenticated using (user_id = auth.uid());
