import { describe, it, expect } from "vitest";
import {
  avalancheOrder,
  snowballOrder,
  breathingRoomOrder,
  simulateWithOrder,
  compareStrategies,
  recommendStrategy,
} from "./strategyEngine";
import { deepCopyCards, sum } from "./payoffEngine";

const threeCards = () => [
  { name: "A", balance: 1000, apr: 10, min: 50 },
  { name: "B", balance: 500, apr: 25, min: 40 },
  { name: "C", balance: 2000, apr: 15, min: 60 },
];

describe("avalancheOrder", () => {
  it("orders by highest APR first", () => {
    const order = avalancheOrder(threeCards()).map((c) => c.name);
    expect(order).toEqual(["B", "C", "A"]);
  });

  it("tie-breaks identical APR by higher balance first", () => {
    const cards = [
      { name: "X", balance: 100, apr: 20, min: 10 },
      { name: "Y", balance: 900, apr: 20, min: 10 },
    ];
    expect(avalancheOrder(cards).map((c) => c.name)).toEqual(["Y", "X"]);
  });
});

describe("snowballOrder", () => {
  it("orders by lowest balance first", () => {
    const order = snowballOrder(threeCards()).map((c) => c.name);
    expect(order).toEqual(["B", "A", "C"]);
  });

  it("tie-breaks identical balance by higher APR first", () => {
    const cards = [
      { name: "X", balance: 500, apr: 5, min: 10 },
      { name: "Y", balance: 500, apr: 20, min: 10 },
    ];
    expect(snowballOrder(cards).map((c) => c.name)).toEqual(["Y", "X"]);
  });
});

describe("breathingRoomOrder", () => {
  it("orders by highest minimum/balance ratio first", () => {
    const cards = [
      { name: "A", balance: 1000, apr: 10, min: 50 }, // ratio 0.05
      { name: "B", balance: 500, apr: 10, min: 100 }, // ratio 0.2
      { name: "C", balance: 3000, apr: 10, min: 30 }, // ratio 0.01
    ];
    expect(breathingRoomOrder(cards).map((c) => c.name)).toEqual(["B", "A", "C"]);
  });
});

describe("simulateWithOrder", () => {
  it("pays off a zero-APR debt with no interest accrual", () => {
    const cards = [{ name: "A", balance: 600, apr: 0, min: 100 }];
    const result = simulateWithOrder(cards, 100, 24, avalancheOrder);
    expect(result.feasible).toBe(true);
    expect(result.totalInterest).toBe(0);
    expect(result.months).toBe(6);
    expect(result.endingBalance).toBeLessThanOrEqual(0.01);
  });

  it("does not overpay when the minimum exceeds the remaining balance", () => {
    const cards = [{ name: "A", balance: 40, apr: 10, min: 50 }];
    const result = simulateWithOrder(cards, 50, 12, avalancheOrder);
    expect(result.endingBalance).toBe(0);
    expect(result.months).toBe(1);
  });

  it("rolls extra payment to the next debt once the priority target clears", () => {
    const cards = [
      { name: "Small", balance: 100, apr: 10, min: 20 },
      { name: "Big", balance: 5000, apr: 15, min: 100 },
    ];
    const result = simulateWithOrder(cards, 500, 60, avalancheOrder);
    expect(result.paidOffOrder.some((p) => p.name === "Small")).toBe(true);
    expect(result.endingBalance).toBeLessThanOrEqual(0.01);
  });

  it("marks a debt as paid off at the correct month and never negative", () => {
    const cards = [{ name: "A", balance: 300, apr: 0, min: 100 }];
    const result = simulateWithOrder(cards, 100, 12, avalancheOrder);
    expect(result.paidOffOrder).toEqual([{ name: "A", month: 3 }]);
  });

  it("handles multiple debts and eventually reaches zero balance", () => {
    const result = simulateWithOrder(threeCards(), 300, 120, avalancheOrder);
    expect(result.feasible).toBe(true);
    expect(result.endingBalance).toBeLessThanOrEqual(0.01);
  });

  it("reports infeasible (not a fabricated plan) when the budget is below total minimums", () => {
    const cards = threeCards(); // total min = 150
    const result = simulateWithOrder(cards, 100, 24, avalancheOrder);
    expect(result.feasible).toBe(false);
    expect(result.planRows).toEqual([]);
    expect(result.months).toBe(0);
  });

  it("reports a non-zero ending balance when the minimum doesn't cover interest (negative amortization), not a fabricated payoff", () => {
    const cards = [{ name: "A", balance: 4000, apr: 27, min: 60 }];
    const result = simulateWithOrder(cards, 60, 240, avalancheOrder);
    expect(result.feasible).toBe(true); // budget covers the stated minimum every month...
    expect(result.endingBalance).toBeGreaterThan(4000); // ...but the debt still isn't actually paid off
    expect(result.months).toBe(240);
  });

  it("does not mutate the caller's original card objects", () => {
    const original = threeCards();
    const copy = deepCopyCards(original);
    simulateWithOrder(copy, 300, 24, avalancheOrder);
    expect(original[0].balance).toBe(1000);
  });
});

describe("compareStrategies", () => {
  it("runs avalanche, snowball, and breathing_room against the same budget", () => {
    const debts = [
      { name: "A", balance: 1000, apr: 10, minimum_payment: 50, status: "active" },
      { name: "B", balance: 500, apr: 25, minimum_payment: 40, status: "active" },
    ];
    const result = compareStrategies({ debts, monthlyBudget: 300 });
    expect(Object.keys(result)).toEqual(["avalanche", "snowball", "breathing_room"]);
    expect(result.avalanche.feasible).toBe(true);
    expect(result.avalanche.firstPaidOff).not.toBeNull();
  });

  it("excludes paid-off/closed debts from the simulation", () => {
    const debts = [
      { name: "Active", balance: 500, apr: 10, minimum_payment: 25, status: "active" },
      { name: "Done", balance: 0, apr: 10, minimum_payment: 25, status: "paid_off" },
    ];
    const result = compareStrategies({ debts, monthlyBudget: 100 });
    expect(result.avalanche.paidOffOrder.some((p) => p.name === "Done")).toBe(false);
  });
});

describe("recommendStrategy", () => {
  it("never recommends an extra payment when the budget is a shortfall (below total minimums)", () => {
    const debts = [{ name: "A", balance: 1000, apr: 15, minimum_payment: 100, status: "active" }];
    const comparisons = compareStrategies({ debts, monthlyBudget: 50 });
    const result = recommendStrategy({ comparisons, totalMinimums: 100, monthlyBudget: 50 });
    expect(result.strategy).toBeNull();
    expect(result.reasons.length).toBeGreaterThan(0);
  });

  it("recommends breathing_room in a cash-constrained scenario where it clears the first debt meaningfully sooner", () => {
    const debts = [
      { name: "SmallHighRatio", balance: 200, apr: 8, minimum_payment: 20, status: "active" },
      { name: "BigHighApr", balance: 8000, apr: 27, minimum_payment: 150, status: "active" },
    ];
    const totalMinimums = sum(debts, (d) => d.minimum_payment);
    const monthlyBudget = totalMinimums + 15; // ~8.8% extra -> well under the 25% cash-constrained threshold
    const comparisons = compareStrategies({ debts, monthlyBudget });
    const result = recommendStrategy({ comparisons, totalMinimums, monthlyBudget });

    expect(comparisons.breathing_room.firstPaidOff.month).toBeLessThan(comparisons.avalanche.firstPaidOff.month);
    expect(result.strategy).toBe("breathing_room");
    expect(result.reasons.length).toBeGreaterThan(0);
    expect(result.tradeoffs.length).toBeGreaterThan(0);
  });

  it("recommends avalanche in an interest-optimization scenario with plenty of slack", () => {
    const debts = [
      { name: "LowAprBigBalance", balance: 3000, apr: 8, minimum_payment: 50, status: "active" },
      { name: "HighAprBigBalance", balance: 5000, apr: 26, minimum_payment: 50, status: "active" },
    ];
    const totalMinimums = sum(debts, (d) => d.minimum_payment); // 100
    const monthlyBudget = totalMinimums + 400; // far above the 25% cash-constrained threshold
    const comparisons = compareStrategies({ debts, monthlyBudget });
    const result = recommendStrategy({ comparisons, totalMinimums, monthlyBudget });

    expect(comparisons.avalanche.totalInterest).toBeLessThan(comparisons.snowball.totalInterest);
    expect(result.strategy).toBe("avalanche");
    expect(result.reasons.length).toBeGreaterThan(0);
  });

  it("always returns populated comparisons for tradeoff explanation data", () => {
    const debts = [
      { name: "A", balance: 1000, apr: 12, minimum_payment: 50, status: "active" },
      { name: "B", balance: 2000, apr: 18, minimum_payment: 60, status: "active" },
    ];
    const totalMinimums = sum(debts, (d) => d.minimum_payment);
    const monthlyBudget = totalMinimums + 100;
    const comparisons = compareStrategies({ debts, monthlyBudget });
    const result = recommendStrategy({ comparisons, totalMinimums, monthlyBudget });

    expect(result.comparisons.avalanche).toBeDefined();
    expect(result.comparisons.snowball).toBeDefined();
    expect(result.comparisons.breathing_room).toBeDefined();
  });
});
