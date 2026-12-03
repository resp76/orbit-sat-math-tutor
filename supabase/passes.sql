-- Season Pass: who has paid, and until when. Run once in Supabase → SQL Editor after schema.sql.
-- The app can only read its own pass. Only the stripe-webhook Edge Function (service role) can grant one.

create table if not exists public.passes (
  account_id uuid primary key references auth.users on delete cascade,
  pass_until timestamptz not null,
  updated_at timestamptz not null default now()
);

-- One row per paid Stripe Checkout session, so a webhook that Stripe retries never grants time twice.
create table if not exists public.payments (
  stripe_session_id text primary key,
  account_id uuid references auth.users on delete set null,
  kind text not null,
  amount_total integer,
  currency text,
  created_at timestamptz not null default now()
);

alter table public.passes enable row level security;
alter table public.payments enable row level security;

drop policy if exists "Read own pass" on public.passes;
create policy "Read own pass" on public.passes for select to authenticated
  using (account_id = (select auth.uid()));
-- payments has no policies: only the service role can see or write it.

-- Adds p_months to the account's pass (from today, or from the current end date if still active).
create or replace function public.grant_pass(
  p_session text, p_account uuid, p_kind text, p_amount integer, p_currency text, p_months integer
) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare
  new_until timestamptz;
begin
  insert into payments (stripe_session_id, account_id, kind, amount_total, currency)
  values (p_session, p_account, p_kind, p_amount, p_currency)
  on conflict (stripe_session_id) do nothing;
  if not found then
    select pass_until into new_until from passes where account_id = p_account;
    return new_until;
  end if;
  insert into passes (account_id, pass_until)
  values (p_account, now() + make_interval(months => p_months))
  on conflict (account_id) do update
    set pass_until = greatest(passes.pass_until, now()) + make_interval(months => p_months), updated_at = now()
  returning pass_until into new_until;
  return new_until;
end $$;

revoke execute on function public.grant_pass(text, uuid, text, integer, text, integer) from public, anon, authenticated;
