/**
 * Safe-to-Pay engine — the core DebtEase feature.
 *
 * Determines how much money can safely be sent as an EXTRA debt payment
 * before the next payday, without touching money needed for essentials,
 * debt minimums, or the user's safety floor.
 *
 * Pure and deterministic: `today` is always passed in, never read from
 * `Date.now()`/`new Date()` internally, so results are fully testable.
 *
 * Design notes (see plan for full rationale):
 * - `next_pay_date` on each income source is trusted as-is; this engine does
 *   not roll stale dates forward.
 * - An essential expense with a `due_day` is a fixed bill (counted in full if
 *   due within the window). An essential expense without a `due_day` is
 *   treated as variable/ongoing (food, gas) and prorated by days-until-payday.
 * - Debts without a `due_day` are excluded from the reserve (not guessed at)
 *   and reported separately via `excludedDebts` so the UI can warn the user
 *   the number may be overstated.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Parses a 'YYYY-MM-DD' date-only string as a local-time Date. Using
 * `new Date(str)` directly parses date-only strings as UTC midnight, which
 * can land on the wrong local day depending on the machine's timezone — a
 * real correctness bug for due-date comparisons, so all date-only strings
 * from the database must go through this instead.
 */
function parseDateOnly(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function daysBetween(from, to) {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / MS_PER_DAY);
}

/**
 * The next occurrence of a given day-of-month on or after `today`.
 * Clamps to the last day of a shorter month (e.g. due_day=31 in Feb -> Feb 28/29).
 */
export function nextOccurrenceOfDueDay(dueDay, today) {
  const base = startOfDay(today);
  const thisMonthDay = Math.min(dueDay, daysInMonth(base.getFullYear(), base.getMonth()));
  const candidate = new Date(base.getFullYear(), base.getMonth(), thisMonthDay);
  if (candidate >= base) return candidate;

  const nextMonthIndex = base.getMonth() + 1;
  const nextMonthDay = Math.min(dueDay, daysInMonth(base.getFullYear(), nextMonthIndex));
  return new Date(base.getFullYear(), nextMonthIndex, nextMonthDay);
}

/** Earliest next_pay_date among active income sources, or null if none. */
export function resolveNextPayDate(incomeSources) {
  const dates = incomeSources
    .filter((s) => s.is_active !== false && s.next_pay_date)
    .map((s) => parseDateOnly(s.next_pay_date));
  if (dates.length === 0) return null;
  return new Date(Math.min(...dates.map((d) => d.getTime())));
}

const DAYS_PER_PERIOD = {
  weekly: 7,
  biweekly: 14,
  semimonthly: 365 / 24,
  monthly: 365 / 12,
};

/** Daily spend rate for a periodic amount. Irregular expenses can't be projected -> 0. */
export function dailyRateForFrequency(amount, frequency) {
  const period = DAYS_PER_PERIOD[frequency];
  if (!period) return 0;
  return amount / period;
}

/**
 * @param {object} params
 * @param {Date} params.today
 * @param {number} params.currentAvailableCash
 * @param {number} params.safetyFloor
 * @param {Array}  params.incomeSources  { take_home_amount, next_pay_date, is_active }
 * @param {Array}  params.expenses       { name, amount, frequency, due_day, is_essential, is_active }
 * @param {Array}  params.debts          { name, minimum_payment, due_day, status }
 */
export function computeSafeToPay({ today, currentAvailableCash, safetyFloor, incomeSources, expenses, debts }) {
  const nextPayDate = resolveNextPayDate(incomeSources);
  if (!nextPayDate) {
    throw new Error("computeSafeToPay requires at least one active income source with a next_pay_date");
  }

  const rawDaysUntilPayday = daysBetween(today, nextPayDate);
  const isPaydayInPast = rawDaysUntilPayday < 0;
  const daysUntilPayday = Math.max(0, rawDaysUntilPayday);

  const incomeInWindow = incomeSources.filter(
    (s) => s.is_active !== false && s.next_pay_date && parseDateOnly(s.next_pay_date) <= nextPayDate
  );
  const incomeArriving = incomeInWindow.reduce((sum, s) => sum + Number(s.take_home_amount), 0);
  const availableCash = Number(currentAvailableCash) + incomeArriving;

  const activeEssentials = expenses.filter((e) => e.is_essential !== false && e.is_active !== false);

  const fixedBills = activeEssentials
    .filter((e) => e.due_day != null)
    .map((e) => ({ ...e, dueDate: nextOccurrenceOfDueDay(e.due_day, today) }))
    .filter((e) => e.dueDate <= nextPayDate);
  const essentialReserve = fixedBills.reduce((sum, e) => sum + Number(e.amount), 0);

  const variableExpenses = activeEssentials.filter((e) => e.due_day == null);
  const variableExpenseItems = variableExpenses.map((e) => ({
    ...e,
    prorated: dailyRateForFrequency(Number(e.amount), e.frequency) * daysUntilPayday,
  }));
  const variableExpenseReserve = variableExpenseItems.reduce((sum, e) => sum + e.prorated, 0);

  const activeDebts = debts.filter((d) => d.status !== "closed" && d.status !== "paid_off");
  const debtsWithDueDate = activeDebts.filter((d) => d.due_day != null);
  const excludedDebts = activeDebts.filter((d) => d.due_day == null);

  const debtMinimums = debtsWithDueDate
    .map((d) => ({ ...d, dueDate: nextOccurrenceOfDueDay(d.due_day, today) }))
    .filter((d) => d.dueDate <= nextPayDate);
  const minimumDebtReserve = debtMinimums.reduce((sum, d) => sum + Number(d.minimum_payment), 0);

  const protectedRequiredSpending = essentialReserve + minimumDebtReserve + variableExpenseReserve;
  const projectedRemaining = availableCash - protectedRequiredSpending;
  const safeExtra = Math.max(0, projectedRemaining - safetyFloor);
  const shortfall = Math.max(0, protectedRequiredSpending - availableCash);

  const status = shortfall > 0 ? "SHORTFALL" : safeExtra <= 0 ? "TIGHT" : "SAFE";

  return {
    nextPayDate,
    daysUntilPayday,
    isPaydayInPast,
    availableCash,
    essentialReserve,
    minimumDebtReserve,
    variableExpenseReserve,
    safetyFloor: Number(safetyFloor),
    safeExtra,
    shortfall,
    status,
    excludedDebts,
    explanationInputs: {
      incomeInWindow: incomeInWindow.map((s) => ({ name: s.name, amount: Number(s.take_home_amount), payDate: s.next_pay_date })),
      essentialBills: fixedBills.map((e) => ({ name: e.name, amount: Number(e.amount), dueDate: e.dueDate })),
      debtMinimums: debtMinimums.map((d) => ({ name: d.name, amount: Number(d.minimum_payment), dueDate: d.dueDate })),
      variableExpenses: variableExpenseItems.map((e) => ({ name: e.name, amount: Number(e.amount), frequency: e.frequency, prorated: e.prorated })),
    },
  };
}
