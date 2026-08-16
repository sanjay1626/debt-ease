/**
 * Payoff strategy engine — Avalanche, Snowball, Breathing Room, and a
 * transparent (non-AI) recommendation layer built on top of them.
 *
 * All three strategies share one simulator (`simulateWithOrder`) and differ
 * only in the debt-priority order they hand it — no duplicated payoff math.
 * Like `payoffEngine.js`, an insufficient budget is never faked into a
 * proportional partial-payment plan: `feasible: false` is returned instead.
 */

import { eps, clamp0, sum, deepCopyCards, activeCards, sortByHighestAprWithBalance } from "./payoffEngine";
import { fmt } from "../utils/format";

const MAX_MONTHS_DEFAULT = 240;

/** Highest APR first (tie: higher balance first) — minimizes total interest. */
export function avalancheOrder(cards) {
  return sortByHighestAprWithBalance(cards);
}

/** Lowest balance first (tie: higher APR first) — fastest early payoff wins. */
export function snowballOrder(cards) {
  return [...cards].sort((a, b) => a.balance - b.balance || b.apr - a.apr);
}

/**
 * Highest minimum_payment/balance ratio first — the debt closest to being
 * eliminated, releasing its required minimum back into the budget soonest.
 * Tie-break: higher APR, then lower balance. This optimizes for freeing up
 * required monthly cash flow, NOT for minimizing total interest.
 */
export function breathingRoomOrder(cards) {
  const ratio = (c) => (c.balance > eps ? c.min / c.balance : 0);
  return [...cards].sort((a, b) => ratio(b) - ratio(a) || b.apr - a.apr || a.balance - b.balance);
}

/**
 * Shared simulator: pays minimums on every active debt each month, then
 * applies remaining budget down `orderFn(cards)` (recomputed every month),
 * rolling to the next debt once the current one clears.
 */
export function simulateWithOrder(cards, monthlyBudget, maxMonths, orderFn) {
  let month = 0;
  let totalInterest = 0;
  const planRows = [];
  const paidOffAt = {};

  while (month < maxMonths && sum(cards, (c) => c.balance) > eps) {
    month += 1;

    for (const c of cards) {
      if (c.balance > eps) {
        const monthlyRate = (c.apr / 100) / 12;
        const interest = c.balance * monthlyRate;
        c.balance += interest;
        totalInterest += interest;
      }
    }

    const active = activeCards(cards);
    const minsDue = sum(active, (c) => Math.min(c.min, c.balance));

    if (monthlyBudget + eps < minsDue) {
      return {
        months: month - 1,
        totalInterest,
        endingBalance: sum(cards, (c) => c.balance),
        planRows,
        feasible: false,
        paidOffOrder: Object.entries(paidOffAt).map(([name, m]) => ({ name, month: m })).sort((a, b) => a.month - b.month),
      };
    }

    let available = monthlyBudget;
    const payments = new Map(cards.map((c) => [c.name, 0]));

    for (const c of active) {
      const payMin = Math.min(c.min, c.balance);
      payments.set(c.name, payMin);
      available -= payMin;
    }

    const order = orderFn(cards).filter((c) => c.balance > eps);
    for (const c of order) {
      if (available <= eps) break;
      const already = payments.get(c.name) || 0;
      const remaining = clamp0(c.balance - already);
      if (remaining <= eps) continue;
      const extraPay = Math.min(available, remaining);
      payments.set(c.name, already + extraPay);
      available -= extraPay;
    }

    for (const c of cards) {
      const pay = payments.get(c.name) || 0;
      const wasActive = c.balance > eps;
      c.balance = clamp0(c.balance - pay);
      if (wasActive && c.balance <= eps && !(c.name in paidOffAt)) {
        paidOffAt[c.name] = month;
      }
    }

    const perCard = {};
    for (const c of cards) perCard[c.name] = payments.get(c.name) || 0;

    planRows.push({
      month,
      totalPaid: monthlyBudget - available,
      totalBalance: sum(cards, (c) => c.balance),
      interestToDate: totalInterest,
      perCard,
    });

    if (sum(cards, (c) => c.balance) <= eps) break;
  }

  return {
    months: month,
    totalInterest,
    endingBalance: sum(cards, (c) => c.balance),
    planRows,
    feasible: true,
    paidOffOrder: Object.entries(paidOffAt).map(([name, m]) => ({ name, month: m })).sort((a, b) => a.month - b.month),
  };
}

const STRATEGY_ORDER_FNS = {
  avalanche: avalancheOrder,
  snowball: snowballOrder,
  breathing_room: breathingRoomOrder,
};

/**
 * Runs all three strategies against the SAME budget so comparisons are fair.
 * Returns month counts only (no calendar dates) — the caller converts
 * `months` to a date with `addMonthsToToday` at render time, keeping this
 * engine free of a "today" dependency, same as payoffEngine.js.
 */
export function compareStrategies({ debts, monthlyBudget, maxMonths = MAX_MONTHS_DEFAULT }) {
  const cards = debts
    .filter((d) => d.status !== "paid_off" && d.status !== "closed")
    .map((d) => ({ name: d.name, balance: Number(d.balance), apr: Number(d.apr), min: Number(d.minimum_payment) }));

  const result = {};
  for (const [key, orderFn] of Object.entries(STRATEGY_ORDER_FNS)) {
    const sim = simulateWithOrder(deepCopyCards(cards), monthlyBudget, maxMonths, orderFn);
    const firstPaidOffRaw = sim.paidOffOrder[0];
    const firstPaidOff = firstPaidOffRaw
      ? {
          name: firstPaidOffRaw.name,
          month: firstPaidOffRaw.month,
          minReleased: cards.find((c) => c.name === firstPaidOffRaw.name)?.min ?? 0,
        }
      : null;

    result[key] = {
      months: sim.months,
      totalInterest: sim.totalInterest,
      endingBalance: sim.endingBalance,
      feasible: sim.feasible,
      planRows: sim.planRows,
      paidOffOrder: sim.paidOffOrder,
      firstPaidOff,
    };
  }
  return result;
}

// Disclosed, fixed thresholds — no ML/hidden scoring. See plan/spec: "must
// not use unexplained magic scoring."
const CASH_CONSTRAINED_RATIO = 0.25; // extra budget below 25% of total minimums = "very little flexible cash"
const BREATHING_ROOM_MIN_MONTHS_SOONER = 2; // Breathing Room's first payoff must land this many months before Avalanche's
const BREATHING_ROOM_MIN_RELEASE_FRACTION = 0.1; // ...and free up at least 10% of total minimums to matter
const AVALANCHE_MIN_INTEREST_SAVINGS_FRACTION = 0.05; // Avalanche must beat Snowball by at least 5% of its own interest to be "meaningful"

/**
 * Transparent, deterministic recommendation — never AI/ML. Returns
 * { strategy, reasons, tradeoffs, comparisons } per spec. `strategy` is
 * `null` (never an extra payment) when the budget doesn't even cover
 * minimums.
 */
export function recommendStrategy({ comparisons, totalMinimums, monthlyBudget }) {
  if (monthlyBudget + eps < totalMinimums) {
    return {
      strategy: null,
      reasons: ["Your monthly budget doesn't cover the sum of your debt minimums, so no extra payment can be safely recommended."],
      tradeoffs: [],
      comparisons,
    };
  }

  const extraBudget = monthlyBudget - totalMinimums;
  const cashConstrained = totalMinimums > 0 && extraBudget < totalMinimums * CASH_CONSTRAINED_RATIO;

  const { avalanche, snowball, breathing_room: breathingRoom } = comparisons;

  if (cashConstrained && breathingRoom.feasible && avalanche.feasible && breathingRoom.firstPaidOff && avalanche.firstPaidOff) {
    const monthsSooner = avalanche.firstPaidOff.month - breathingRoom.firstPaidOff.month;
    const releasedFraction = totalMinimums > 0 ? breathingRoom.firstPaidOff.minReleased / totalMinimums : 0;

    if (monthsSooner >= BREATHING_ROOM_MIN_MONTHS_SOONER && releasedFraction >= BREATHING_ROOM_MIN_RELEASE_FRACTION) {
      const interestDelta = breathingRoom.totalInterest - avalanche.totalInterest;
      return {
        strategy: "breathing_room",
        reasons: [
          `You have only ${fmt(extraBudget)}/mo of flexible cash beyond your minimums.`,
          `Paying off ${breathingRoom.firstPaidOff.name} first is estimated to free up its ${fmt(breathingRoom.firstPaidOff.minReleased)}/mo minimum ${monthsSooner} month${monthsSooner !== 1 ? "s" : ""} sooner than Avalanche.`,
        ],
        tradeoffs: [
          interestDelta > 0
            ? `Avalanche is estimated to save ${fmt(interestDelta)} more in interest but releases monthly cash more slowly.`
            : "Breathing Room is estimated to cost about the same or less in interest here, with faster cash-flow relief.",
        ],
        comparisons,
      };
    }
  }

  if (avalanche.feasible && snowball.feasible) {
    const interestSavings = snowball.totalInterest - avalanche.totalInterest;
    const meaningfulSavings = avalanche.totalInterest > 0 && interestSavings >= avalanche.totalInterest * AVALANCHE_MIN_INTEREST_SAVINGS_FRACTION;

    if (!cashConstrained && meaningfulSavings) {
      const monthsDiff = snowball.firstPaidOff && avalanche.firstPaidOff ? avalanche.firstPaidOff.month - snowball.firstPaidOff.month : 0;
      return {
        strategy: "avalanche",
        reasons: [`Avalanche is estimated to save ${fmt(interestSavings)} in interest compared to Snowball by targeting your highest-APR debt first.`],
        tradeoffs: [
          monthsDiff > 0
            ? `Snowball would pay off your first debt ${monthsDiff} month${monthsDiff !== 1 ? "s" : ""} sooner for an earlier motivational win, but costs more in interest.`
            : "Snowball offers a similar first-payoff timeline with less total interest savings.",
        ],
        comparisons,
      };
    }
  }

  // Default: Avalanche never costs more in interest than the alternatives —
  // the safe fallback when no cash-flow urgency or large interest gap stands out.
  const snowballSooner =
    snowball.feasible && avalanche.feasible && snowball.firstPaidOff && avalanche.firstPaidOff && snowball.firstPaidOff.month < avalanche.firstPaidOff.month;
  return {
    strategy: "avalanche",
    reasons: ["No strong cash-flow or interest signal favors a different strategy, so Avalanche (minimizing total interest) is the default recommendation."],
    tradeoffs: snowballSooner ? ["Snowball would pay off your first debt sooner for motivational progress, at a small interest cost."] : [],
    comparisons,
  };
}
