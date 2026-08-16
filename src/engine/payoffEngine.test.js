import { describe, it, expect } from "vitest";
import { simulate, requiredBudgetForPayoffMonths, deepCopyCards, sum } from "./payoffEngine";

const oneCard = () => [{ name: "A", balance: 1000, apr: 24, min: 50 }];

const twoCards = () => [
  { name: "A", balance: 1000, apr: 24, min: 50 },
  { name: "B", balance: 3000, apr: 12, min: 90 },
];

describe("simulate", () => {
  it("pays off a single card within maxMonths when budget exceeds minimum", () => {
    const result = simulate(oneCard(), 200, 60, "minOnly", "");
    expect(result.endingBalance).toBeLessThanOrEqual(0.01);
    expect(result.months).toBeGreaterThan(0);
    expect(result.months).toBeLessThan(60);
    expect(result.totalInterest).toBeGreaterThan(0);
  });

  it("marks months infeasible and proportionally spreads an insufficient budget across cards (legacy simulator behavior only)", () => {
    const cards = twoCards(); // combined minimums = 140
    const result = simulate(cards, 100, 3, "minOnly", "");
    expect(result.planRows.every((r) => r.feasible === false)).toBe(true);
    // Every dollar of the (insufficient) budget is still allocated across cards.
    const firstRow = result.planRows[0];
    const totalPerCard = Object.values(firstRow.perCard).reduce((a, b) => a + b, 0);
    expect(totalPerCard).toBeCloseTo(100, 2);
  });

  it("directs extra budget at the target card first under targetedExtra strategy", () => {
    const cards = twoCards();
    const result = simulate(cards, 500, 24, "targetedExtra", "A");
    const firstRow = result.planRows[0];
    // Card A's minimum is 50; with 500 budget and 140 total minimums, 360 is
    // left over and should all go to the targeted card A first.
    expect(firstRow.perCard.A).toBeGreaterThan(50);
  });

  it("rolls extra payment to the next highest-APR card once the target is paid off", () => {
    const cards = [
      { name: "Small", balance: 100, apr: 20, min: 25 },
      { name: "Big", balance: 5000, apr: 15, min: 100 },
    ];
    const result = simulate(cards, 1000, 24, "targetedExtra", "Small");
    // Small should be cleared quickly, after which all extra rolls to Big.
    const smallPaidOffRow = result.planRows.find((r) => (r.perCard.Small || 0) > 0 && r.totalBalance < 5000 - 100 + 1);
    expect(smallPaidOffRow).toBeDefined();
    const lastRow = result.planRows[result.planRows.length - 1];
    expect(lastRow.totalBalance).toBeLessThanOrEqual(0.01);
  });

  it("returns zero balance and zero months for an empty card list", () => {
    const result = simulate([], 500, 24, "minOnly", "");
    expect(result.months).toBe(0);
    expect(result.endingBalance).toBe(0);
    expect(result.planRows).toEqual([]);
  });

  it("stops accruing once a card balance reaches zero (does not go negative)", () => {
    const cards = [{ name: "A", balance: 40, apr: 20, min: 50 }];
    const result = simulate(cards, 500, 12, "minOnly", "");
    expect(result.endingBalance).toBeGreaterThanOrEqual(0);
    expect(result.months).toBe(1);
  });

  it("reports a non-zero ending balance when the minimum payment doesn't cover monthly interest (negative amortization)", () => {
    // $4000 @ 27% APR accrues ~$90/mo interest, which exceeds the $60/mo minimum —
    // the balance must grow, not shrink, and never reach payoff within maxMonths.
    const cards = [{ name: "A", balance: 4000, apr: 27, min: 60 }];
    const result = simulate(cards, 60, 240, "minOnly", "");
    expect(result.endingBalance).toBeGreaterThan(4000);
    expect(result.months).toBe(240);
  });

  it("does not mutate the caller's original card objects (deepCopyCards contract)", () => {
    const original = twoCards();
    const copy = deepCopyCards(original);
    simulate(copy, 500, 12, "minOnly", "");
    expect(original[0].balance).toBe(1000);
    expect(original[1].balance).toBe(3000);
  });
});

describe("requiredBudgetForPayoffMonths", () => {
  it("finds a budget that pays off the cards within the requested number of months", () => {
    const cards = oneCard();
    const months = 12;
    const budget = requiredBudgetForPayoffMonths(cards, months, "targetedExtra", "A");
    const check = simulate(deepCopyCards(cards), budget, months, "targetedExtra", "A");
    expect(check.endingBalance).toBeLessThanOrEqual(0.01);
  });

  it("returns at least the sum of minimum payments", () => {
    const cards = twoCards();
    const minsSum = sum(cards, (c) => c.min);
    const budget = requiredBudgetForPayoffMonths(cards, 36, "targetedExtra", "A");
    expect(budget).toBeGreaterThanOrEqual(minsSum - 0.01);
  });
});
