/**
 * Deterministic credit-card payoff simulator.
 *
 * NOTE: the "shortfall" path here (available budget below required minimums)
 * spreads the shortfall proportionally across cards by minimum-payment weight.
 * That is legacy behavior specific to this standalone simulator/comparison
 * tool. It must NOT be reused as the basis for the Safe-to-Pay engine's
 * shortfall mode, which instead must refuse to imply that a partial payment
 * satisfies a required minimum.
 */

export const eps = 0.005;

export const clamp0 = (x) => Math.max(0, x);

export function sum(arr, fn = (x) => x) {
  return arr.reduce((a, x) => a + fn(x), 0);
}

export function deepCopyCards(cards) {
  return cards.map((c) => ({ name: c.name, balance: c.balance, apr: c.apr, min: c.min }));
}

export function sortByHighestAprWithBalance(cards) {
  return [...cards].sort((a, b) => b.apr - a.apr || b.balance - a.balance);
}

export function activeCards(cards) {
  return cards.filter((c) => c.balance > eps);
}

export function simulate(cards, monthlyBudget, maxMonths, strategy, targetName) {
  let month = 0;
  let totalInterest = 0;
  const planRows = [];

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

    let feasible = true;
    let available = monthlyBudget;

    const payments = new Map(cards.map((c) => [c.name, 0]));

    if (available + eps < minsDue) {
      feasible = false;
      const weights = active.map((c) => ({ c, w: Math.min(c.min, c.balance) }));
      const wsum = sum(weights, (x) => x.w) || 1;
      for (const { c, w } of weights) payments.set(c.name, available * (w / wsum));
      available = 0;
    } else {
      for (const c of active) {
        const payMin = Math.min(c.min, c.balance);
        payments.set(c.name, (payments.get(c.name) || 0) + payMin);
        available -= payMin;
      }

      if (strategy === "targetedExtra" && available > eps) {
        const byApr = sortByHighestAprWithBalance(cards).filter((c) => c.balance > eps);
        const target = byApr.find((c) => c.name === targetName);
        const rest = byApr.filter((c) => c.name !== targetName);
        const targetOrder = [];
        if (target) targetOrder.push(target);
        targetOrder.push(...rest);

        for (const t of targetOrder) {
          if (available <= eps) break;
          const already = payments.get(t.name) || 0;
          const remaining = clamp0(t.balance - already);
          if (remaining <= eps) continue;
          const extraPay = Math.min(available, remaining);
          payments.set(t.name, already + extraPay);
          available -= extraPay;
        }
      }
    }

    for (const c of cards) {
      const pay = payments.get(c.name) || 0;
      c.balance = clamp0(c.balance - pay);
    }

    const perCard = {};
    for (const c of cards) perCard[c.name] = payments.get(c.name) || 0;

    planRows.push({
      month,
      feasible,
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
  };
}

export function requiredBudgetForPayoffMonths(originalCards, payoffMonths, strategy, targetName) {
  const cardsBase = deepCopyCards(originalCards);
  const minsSum = sum(cardsBase, (c) => c.min);
  let lo = minsSum;
  let hi = Math.max(minsSum, 50);
  const maxExpand = 40;
  let expands = 0;

  const paidOffWithin = (budget) => {
    const sim = simulate(deepCopyCards(cardsBase), budget, payoffMonths, strategy, targetName);
    return sim.endingBalance <= 0.01;
  };

  if (paidOffWithin(lo)) return lo;

  while (!paidOffWithin(hi) && expands < maxExpand) {
    hi *= 1.6;
    expands += 1;
    if (hi > 1_000_000) break;
  }

  if (!paidOffWithin(hi)) return hi;

  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (paidOffWithin(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}
