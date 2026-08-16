# DebtEase

**DebtEase — Pay down debt without running out of money.**

DebtEase helps people figure out how much they can safely put toward debt
without leaving themselves unable to afford necessities before their next
paycheck. It includes a public payoff calculator/simulator (try it without
an account) and, once signed in, persisted income/expenses/debts and a
Safe-to-Pay calculation backed by Supabase.

This build is an in-progress production MVP. The full dashboard layout and
settings are not yet implemented — see [Roadmap](#roadmap).

## Features (current)

- Public payoff calculator: minimum-payments-only vs. targeted-extra-payment
  scenarios, an interactive balance chart, a full payment ledger, and an
  auto-budget estimator — all in-memory, no account required.
- Real authentication: sign up, email verification, login, logout, forgot/reset
  password, session restore on refresh.
- Persisted debts (`/app/debts`), income (`/app/income`), and expenses
  (`/app/expenses`) — add, edit, delete — backed by Supabase Postgres with Row
  Level Security so each user only ever sees their own data.
- **Safe-to-Pay engine**: the "Your Money Until Payday" card on
  `/app/dashboard` computes exactly how much is safe to put toward extra debt
  payments before the next payday, without touching money needed for
  essentials, debt minimums, or a user-defined safety floor. Enters an
  explicit **Shortfall Mode** (no fabricated "safe" number) when planned cash
  can't cover protected essentials and debt minimums. An expandable breakdown
  shows exactly which bills/debts fed each number.
- **Debt payment recording**: record a real payment against any debt (amount,
  date, minimum/extra/manual, notes) — reduces the actual balance, never
  negative, marks the debt paid off at $0, and decrements the user's tracked
  available cash so Safe-to-Pay never re-suggests already-spent money. (Each
  payment is persisted to `debt_payments`, but there is not yet a UI screen
  that lists past payments back to the user — see Roadmap.)
- **Payoff strategy engine** (`/app/plan`): compares Avalanche, Snowball, and
  Breathing Room on the same monthly budget, plus a transparent
  (non-AI, disclosed-threshold) DebtEase Recommended pick with reasons and
  tradeoffs. Never recommends an extra payment when the budget doesn't even
  cover minimums, and never shows a fabricated payoff date for a debt whose
  minimum payment doesn't cover its own interest (negative amortization) —
  it says so explicitly instead.
- **Automatic per-payday allocation** on the dashboard: using Safe-to-Pay's
  leftover figure directly (no separate monthly budget to set up), suggests
  which single debt to put extra money toward (Avalanche order) and lets you
  record that payment in one click. Hidden whenever Safe-to-Pay's number is
  known-unreliable (see stale-payday warning below) or there's nothing safe
  to allocate.
- **Stale-payday protection**: if a user's stored "next payday" has already
  passed, the Safe-to-Pay engine flags it explicitly instead of silently
  computing a zero-width window (which would otherwise show $0 essentials/
  minimums as if that were real). The dashboard surfaces a prominent warning
  on the Safe-to-Pay card itself and suppresses the payment-allocation
  suggestion until the payday is corrected.
- A real payoff-projection chart and a debt-composition donut chart (share of
  total balance per debt, updates live as balances change) on the dashboard,
  both driven by actual debts.

## Tech stack

- React 19 + Vite
- Tailwind CSS
- Recharts for the balance chart
- react-router-dom for routing
- Supabase (Postgres + Auth) for persistence
- Vitest for unit tests

## Getting started

Prerequisites: Node.js 18+ and npm, and a Supabase project (see
[SUPABASE_SETUP.md](SUPABASE_SETUP.md)).

```bash
npm install
cp .env.example .env   # fill in VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

Open `http://localhost:5173`.

Other scripts:

```bash
npm run build     # production build
npm run preview   # preview the production build
npm run lint      # ESLint
npm run test      # Vitest
```

## Project structure

```
src/
  engine/        deterministic engines: payoffEngine.js, safeToPayEngine.js, strategyEngine.js (+ tests for all three)
  utils/         formatting/date helpers
  lib/           Supabase client
  hooks/         auth context/provider/hook
  services/      Supabase data-access functions (debtService, incomeService, expenseService, profileService, paymentService)
  components/
    ui/          shared presentational components (StatCard, InputField, DueDaySelect, ...)
    features/    feature-specific components, grouped by area:
                 auth/        login/signup/forgot-reset password forms
                 debts/       DebtForm, RecordPaymentForm
                 income/      IncomeForm
                 expenses/    ExpenseForm
                 dashboard/   MoneyUntilPaydayCard, PaydayAllocationCard, DebtPayoffChart,
                              DebtBalancePieChart
                 plan/        StrategyComparisonCard, RecommendationBanner, MonthlyAllocationBreakdown
    layout/      AppLayout (protected-app shell/nav)
  pages/         route-level components
supabase/
  migrations/    SQL migrations (schema, RLS, triggers)
```

See [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for database setup and
[DEPLOYMENT.md](DEPLOYMENT.md) / [TESTING.md](TESTING.md) for release and
test checklists.

## Routes

| Path | Access | Description |
|---|---|---|
| `/` | Public | Payoff calculator/demo (in-memory) |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | Public | Auth flows |
| `/privacy`, `/terms` | Public | Placeholder legal pages (MVP) |
| `/app/dashboard` | Signed in | Money Until Payday (Safe-to-Pay), per-payday allocation suggestion, debt composition donut, and payoff projection chart |
| `/app/debts` | Signed in | Debt CRUD + record payments |
| `/app/income` | Signed in | Income source CRUD + available cash/safety floor |
| `/app/expenses` | Signed in | Expense CRUD |
| `/app/plan` | Signed in | Strategy comparison (Avalanche/Snowball/Breathing Room) + recommendation |

## Roadmap

Not yet built (tracked in the product spec, deliberately deferred):

- **Payment history / ledger view** — `debt_payments` rows are written on
  every recorded payment and `paymentService.listPaymentsForDebt()` already
  exists, but no page or component surfaces that list back to the user yet.
  Currently the only visible effect of a payment is the reduced balance
  (reflected live in the debt list and the dashboard donut chart).
- Full dashboard layout ("Upcoming" chronological events)
- Settings (profile, currency, notification prefs, delete account)
- Polished multi-step onboarding wizard (income/expenses/debts currently use
  plain CRUD pages instead)
- Truly atomic (single-transaction) payment recording — currently three
  sequential requests (insert payment, update debt balance, update profile
  cash); a Postgres RPC function would close the small gap where a later
  request could fail after an earlier one succeeds
- Bank sync (Plaid), billing (Stripe), AI explanations — intentionally out
  of scope for this MVP; see spec for future architecture notes.

## License

MIT License
