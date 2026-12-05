-- CTET Practice: database tables for Supabase.
-- Run this once in Supabase → SQL Editor → New query → Run.

-- One row per finished test (set attempt)
create table if not exists public.attempts (
  id            uuid primary key default gen_random_uuid(),
  client_id     text unique,               -- id created in the browser (prevents duplicates when re-syncing)
  created_at    timestamptz not null default now(),
  student       text not null,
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

create index if not exists attempts_student_idx on public.attempts (student, created_at desc);
create index if not exists practice_student_idx on public.practice_events (student, created_at desc);

-- Row Level Security: the website uses the public anon key, so allow it to add and read rows.
-- NOTE: anyone who has the site URL could read these rows. Only names and scores are stored.
alter table public.attempts enable row level security;
alter table public.practice_events enable row level security;

drop policy if exists "site can insert attempts" on public.attempts;
create policy "site can insert attempts" on public.attempts for insert to anon with check (true);
drop policy if exists "site can read attempts" on public.attempts;
create policy "site can read attempts" on public.attempts for select to anon using (true);

drop policy if exists "site can insert practice" on public.practice_events;
create policy "site can insert practice" on public.practice_events for insert to anon with check (true);

-- Handy view: progress by concept for each student (open it in Table Editor or query it)
create or replace view public.concept_progress as
select a.student,
       c.key as concept,
       sum((c.value->>'right')::int)  as right_answers,
       sum((c.value->>'total')::int)  as total_answers,
       round(100.0 * sum((c.value->>'right')::int) / nullif(sum((c.value->>'total')::int), 0)) as percent
from public.attempts a, jsonb_each(a.concept_stats) c
group by a.student, c.key
order by a.student, percent;
