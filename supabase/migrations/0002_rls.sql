-- Row Level Security: every user-owned table is locked to its own rows.
-- Policies use (select auth.uid()) = user_id per Supabase's recommended
-- pattern (the subquery lets Postgres cache the result per statement
-- instead of re-evaluating auth.uid() per row).

alter table public.profiles enable row level security;
alter table public.income_sources enable row level security;
alter table public.expenses enable row level security;
alter table public.debts enable row level security;
alter table public.debt_payments enable row level security;
alter table public.payoff_plans enable row level security;

-- profiles (user_id is the primary key)
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "profiles_delete_own" on public.profiles
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- income_sources
create policy "income_sources_select_own" on public.income_sources
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "income_sources_insert_own" on public.income_sources
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "income_sources_update_own" on public.income_sources
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "income_sources_delete_own" on public.income_sources
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- expenses
create policy "expenses_select_own" on public.expenses
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "expenses_insert_own" on public.expenses
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "expenses_update_own" on public.expenses
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "expenses_delete_own" on public.expenses
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- debts
create policy "debts_select_own" on public.debts
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "debts_insert_own" on public.debts
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "debts_update_own" on public.debts
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "debts_delete_own" on public.debts
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- debt_payments
create policy "debt_payments_select_own" on public.debt_payments
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "debt_payments_insert_own" on public.debt_payments
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "debt_payments_update_own" on public.debt_payments
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "debt_payments_delete_own" on public.debt_payments
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- payoff_plans
create policy "payoff_plans_select_own" on public.payoff_plans
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "payoff_plans_insert_own" on public.payoff_plans
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "payoff_plans_update_own" on public.payoff_plans
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "payoff_plans_delete_own" on public.payoff_plans
  for delete to authenticated
  using ((select auth.uid()) = user_id);
