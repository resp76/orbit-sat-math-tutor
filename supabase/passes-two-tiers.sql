-- Two Season Passes (2026-12-04): Full SAT ($39, Math + Reading & Writing) and Math-only ($29).
-- Run once in Supabase → SQL Editor after passes.sql. Safe to run again.
--
-- passes.scope is 'full' or 'math'. Every pass that exists when this runs becomes 'full', so people who
-- bought the original $29 Season Pass get Reading & Writing at no extra charge.
-- Passes now run to a fixed end date (the end of the spring SAT season) instead of 3 months.

alter table public.passes add column if not exists scope text not null default 'full';
alter table public.passes drop constraint if exists passes_scope_check;
alter table public.passes add constraint passes_scope_check check (scope in ('full', 'math'));
-- New rows must say which pass they are; only existing rows were defaulted to 'full' above.
alter table public.passes alter column scope drop default;

-- Grants a pass that runs until p_until (or keeps a later end date already on the account).
-- A Full SAT purchase upgrades a Math-only pass; a Math-only purchase never downgrades a Full SAT pass.
create or replace function public.grant_season(
  p_session text, p_account uuid, p_kind text, p_amount integer, p_currency text, p_until timestamptz, p_scope text
) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare
  new_until timestamptz;
begin
  if p_scope not in ('full', 'math') then raise exception 'bad scope %', p_scope; end if;
  insert into payments (stripe_session_id, account_id, kind, amount_total, currency)
  values (p_session, p_account, p_kind, p_amount, p_currency)
  on conflict (stripe_session_id) do nothing;
  if not found then
    select pass_until into new_until from passes where account_id = p_account;
    return new_until;
  end if;
  insert into passes (account_id, pass_until, scope)
  values (p_account, p_until, p_scope)
  on conflict (account_id) do update
    set pass_until = greatest(passes.pass_until, excluded.pass_until),
        scope = case when passes.scope = 'full' and passes.pass_until > now() then 'full' else excluded.scope end,
        updated_at = now()
  returning pass_until into new_until;
  return new_until;
end $$;

revoke execute on function public.grant_season(text, uuid, text, integer, text, timestamptz, text) from public, anon, authenticated;
