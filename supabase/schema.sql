-- Orbit accounts and cloud sync. Run once in the Supabase SQL editor (see docs/SUPABASE_SETUP.md).
-- One row per learner. An account (one email sign-in, usually a parent or a student) can hold several learners.

create table if not exists public.learners (
  id uuid primary key,                      -- the learner id the app already creates on the device
  account_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null default '',
  pin_hash text,                            -- the optional per-learner device PIN (salted SHA-256), not a password
  state jsonb not null default '{}'::jsonb, -- profile, diagnostic, attempts, tests, study days
  deleted boolean not null default false,   -- kept as a marker so other devices remove the learner too
  updated_at timestamptz not null default now()
);

create index if not exists learners_account_id_idx on public.learners (account_id);

-- Row-level security: a signed-in account can only see and change its own learners.
alter table public.learners enable row level security;

drop policy if exists "Accounts read their learners" on public.learners;
create policy "Accounts read their learners" on public.learners
  for select to authenticated using (account_id = (select auth.uid()));

drop policy if exists "Accounts add their learners" on public.learners;
create policy "Accounts add their learners" on public.learners
  for insert to authenticated with check (account_id = (select auth.uid()));

drop policy if exists "Accounts update their learners" on public.learners;
create policy "Accounts update their learners" on public.learners
  for update to authenticated using (account_id = (select auth.uid())) with check (account_id = (select auth.uid()));
