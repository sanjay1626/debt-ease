-- DebtEase initial schema
-- Tables: profiles, income_sources, expenses, debts, debt_payments, payoff_plans

create extension if not exists "pgcrypto";

-- Shared trigger to keep updated_at current on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================
-- profiles
-- =========================
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  currency text not null default 'USD',
  current_available_cash numeric(12,2) not null default 0 check (current_available_cash >= 0),
  safety_floor numeric(12,2) not null default 100 check (safety_floor >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- =========================
-- income_sources
-- =========================
create table public.income_sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  take_home_amount numeric(12,2) not null check (take_home_amount >= 0),
  frequency text not null check (frequency in ('weekly', 'biweekly', 'semimonthly', 'monthly', 'irregular')),
  next_pay_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index income_sources_user_id_idx on public.income_sources(user_id);
create index income_sources_next_pay_date_idx on public.income_sources(next_pay_date);

create trigger income_sources_set_updated_at
  before update on public.income_sources
  for each row execute function public.set_updated_at();

-- =========================
-- expenses
-- =========================
create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text,
  amount numeric(12,2) not null check (amount >= 0),
  frequency text not null check (frequency in ('weekly', 'biweekly', 'semimonthly', 'monthly', 'irregular')),
  due_day integer check (due_day is null or (due_day between 1 and 31)),
  is_essential boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index expenses_user_id_idx on public.expenses(user_id);

create trigger expenses_set_updated_at
  before update on public.expenses
  for each row execute function public.set_updated_at();

-- =========================
-- debts
-- =========================
create table public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  debt_type text not null default 'credit_card'
    check (debt_type in ('credit_card', 'personal_loan', 'auto_loan', 'student_loan', 'medical', 'other')),
  balance numeric(12,2) not null check (balance >= 0),
  apr numeric(7,4) not null default 0 check (apr >= 0),
  minimum_payment numeric(12,2) not null check (minimum_payment >= 0),
  due_day integer check (due_day is null or (due_day between 1 and 31)),
  credit_limit numeric(12,2) check (credit_limit is null or credit_limit >= 0),
  promo_apr numeric(7,4) check (promo_apr is null or promo_apr >= 0),
  promo_end_date date,
  status text not null default 'active' check (status in ('active', 'paid_off', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index debts_user_id_idx on public.debts(user_id);
create index debts_promo_end_date_idx on public.debts(promo_end_date);

create trigger debts_set_updated_at
  before update on public.debts
  for each row execute function public.set_updated_at();

-- =========================
-- debt_payments
-- =========================
create table public.debt_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  debt_id uuid not null references public.debts(id) on delete cascade,
  amount numeric(12,2) not null check (amount >= 0),
  payment_date date not null,
  payment_type text check (payment_type in ('minimum', 'extra', 'manual')),
  notes text,
  created_at timestamptz not null default now()
);

create index debt_payments_user_id_idx on public.debt_payments(user_id);
create index debt_payments_debt_id_idx on public.debt_payments(debt_id);
create index debt_payments_payment_date_idx on public.debt_payments(payment_date);

-- =========================
-- payoff_plans
-- =========================
create table public.payoff_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  strategy text check (strategy in ('avalanche', 'snowball', 'breathing_room', 'recommended')),
  safe_extra_amount numeric(12,2),
  estimated_payoff_date date,
  estimated_interest numeric(12,2),
  estimated_months integer,
  inputs jsonb,
  created_at timestamptz not null default now()
);

create index payoff_plans_user_id_idx on public.payoff_plans(user_id);
