# Testing

## Automated

```bash
npm run lint   # ESLint — must be clean
npm run test   # Vitest — must pass
npm run build  # production build — must succeed
```

Automated coverage is the three deterministic engines:

- `src/engine/payoffEngine.test.js`: sufficient-budget payoff, insufficient-budget
  (shortfall) behavior, targeted-extra-payment allocation, extra payment rolling
  to the next card once a target is cleared, empty card list,
  `requiredBudgetForPayoffMonths` correctness, and negative amortization (a
  minimum payment that doesn't cover monthly interest never reaches payoff —
  `endingBalance` stays above the starting balance, it isn't reported as paid off).
- `src/engine/safeToPayEngine.test.js`: positive surplus, exactly-zero surplus,
  safety floor consuming surplus, insufficient income (SHORTFALL), weekly/biweekly/
  monthly pay dates, variable-expense proration (the spec's $600/month-food-over-
  10-days example), essential expense due before vs. after payday, debt minimum
  due before payday, a debt with no due date (excluded + reported, not guessed
  at), no debts, no expenses, and `resolveNextPayDate`/`nextOccurrenceOfDueDay`/
  `dailyRateForFrequency` edge cases (month-end clamping, irregular frequency).
- `src/engine/strategyEngine.test.js`: avalanche/snowball/breathing_room ordering
  (including tie-breaks), zero-interest payoff, no-overpay when minimum exceeds
  remaining balance, extra payment rolling to the next debt, insufficient budget
  (`feasible: false`, no fabricated plan), negative amortization, and the
  recommendation engine (shortfall never recommends extra payment, a
  cash-constrained scenario picks Breathing Room, an interest-optimization
  scenario picks Avalanche, tradeoff data always populated).

No component/integration tests exist yet — add them as the full dashboard and
settings land.

## Manual (this gate's scope)

Requires a Supabase project with the migrations applied — see
[SUPABASE_SETUP.md](SUPABASE_SETUP.md).

- [ ] Public calculator (`/`) works without signing in: add/remove cards, change
      budget, toggle scenarios, chart and ledger update.
- [ ] Sign up with a new email → verification email arrives → clicking the link
      verifies the account.
- [ ] Log in with a verified account.
- [ ] Refresh the page while signed in → session persists (no forced logout).
- [ ] Log out → redirected away from `/app/*`.
- [ ] Visiting `/app/dashboard` or `/app/debts` while signed out redirects to `/login`.
- [ ] Forgot password → email arrives → reset link lands on `/reset-password` → new
      password works for the next login.
- [ ] Add, edit, and delete a debt on `/app/debts`, an income source on
      `/app/income`, and an expense on `/app/expenses`; loading/empty/error states
      render correctly (try disconnecting network to see the error banner).
- [ ] Adding a second item right after a first (e.g. two expenses back-to-back)
      does not leak field values from the first into the second — the "Add" form
      must reset after a successful create (regression test: this broke once
      during Gate 2 development, see git history on `DebtForm`/`IncomeForm`/`ExpenseForm`).
- [ ] `/app/dashboard` shows "Add your income to see Safe-to-Pay" until an income
      source exists, then shows the Money Until Payday card with real numbers.
- [ ] A debt with no due date triggers the "N debts have no due date" warning
      banner on the dashboard and is excluded from Debt Minimums Due.
- [ ] Forcing a shortfall (large essential bill vs. low cash/income) shows
      Shortfall Mode — no fabricated Safe-to-Pay number, exact required copy.
- [ ] Two different accounts never see each other's debts/income/expenses (see
      the RLS check in SUPABASE_SETUP.md).
- [ ] Editing a debt's Due Day via the dropdown while the "Add Debt" form is
      also visible on the page updates only that debt (regression test: a
      hardcoded, non-unique `id` on the form inputs once caused a click in one
      form to silently land in the other; fixed via `useId()`).
- [ ] Recording a payment on `/app/debts` reduces the real balance, never goes
      negative, and marks the debt "PAID OFF" at $0.
- [ ] `/app/plan`: the recommendation banner and three strategy cards render
      with real numbers; lowering the budget below the sum of minimums shows
      "no extra payment recommended" instead of a fabricated plan; a debt whose
      minimum doesn't cover its own interest shows "20+ years" / a clear
      warning instead of a specific payoff date, on both `/app/plan` and the
      dashboard's payoff projection chart.
- [ ] No console errors during the flows above.
- [ ] `/privacy` and `/terms` render (no more `#` links in the footer).
- [ ] Mobile widths (375px, 390px) render without horizontal scroll on `/`,
      `/login`, `/app/debts`, `/app/income`, `/app/expenses`, and `/app/plan`.

## Not yet covered (future phases)

The full dashboard layout ("Upcoming" events) and Settings still need both
automated and manual test coverage once built.
