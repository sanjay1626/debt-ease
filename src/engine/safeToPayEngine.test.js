import { describe, it, expect } from "vitest";
import { computeSafeToPay, resolveNextPayDate, nextOccurrenceOfDueDay, dailyRateForFrequency } from "./safeToPayEngine";

const TODAY = new Date(2024, 0, 1); // Mon Jan 1, 2024

function income(overrides = {}) {
  return { name: "Job", take_home_amount: 1000, next_pay_date: "2024-01-08", is_active: true, ...overrides };
}

describe("computeSafeToPay", () => {
  it("returns a positive safeExtra when cash comfortably covers everything (positive surplus)", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 200,
      safetyFloor: 100,
      incomeSources: [income()],
      expenses: [],
      debts: [],
    });
    expect(result.availableCash).toBe(1200);
    expect(result.safeExtra).toBe(1100);
    expect(result.shortfall).toBe(0);
    expect(result.status).toBe("SAFE");
  });

  it("returns exactly zero safeExtra and TIGHT status when remaining cash exactly equals the safety floor", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 0,
      safetyFloor: 100,
      incomeSources: [income({ take_home_amount: 500 })],
      expenses: [{ name: "Rent", amount: 400, frequency: "monthly", due_day: 5, is_essential: true }],
      debts: [],
    });
    expect(result.availableCash).toBe(500);
    expect(result.essentialReserve).toBe(400);
    expect(result.safeExtra).toBe(0);
    expect(result.status).toBe("TIGHT");
  });

  it("lets the safety floor consume an otherwise-positive surplus down to zero", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 200,
      safetyFloor: 1300,
      incomeSources: [income()],
      expenses: [],
      debts: [],
    });
    expect(result.availableCash).toBe(1200);
    expect(result.safeExtra).toBe(0);
    expect(result.shortfall).toBe(0);
    expect(result.status).toBe("TIGHT");
  });

  it("enters SHORTFALL when available cash cannot cover protected essentials", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 0,
      safetyFloor: 100,
      incomeSources: [income({ take_home_amount: 100 })],
      expenses: [{ name: "Rent", amount: 500, frequency: "monthly", due_day: 5, is_essential: true }],
      debts: [],
    });
    expect(result.availableCash).toBe(100);
    expect(result.essentialReserve).toBe(500);
    expect(result.safeExtra).toBe(0);
    expect(result.shortfall).toBe(400);
    expect(result.status).toBe("SHORTFALL");
  });

  it("uses the earliest next_pay_date across income sources and only counts income arriving within the window (weekly)", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 0,
      safetyFloor: 0,
      incomeSources: [
        income({ name: "Weekly Job", take_home_amount: 400, next_pay_date: "2024-01-08" }), // 7 days
        income({ name: "Side Gig", take_home_amount: 250, next_pay_date: "2024-01-20" }), // outside window
      ],
      expenses: [],
      debts: [],
    });
    expect(result.daysUntilPayday).toBe(7);
    expect(result.availableCash).toBe(400);
    expect(result.explanationInputs.incomeInWindow).toHaveLength(1);
    expect(result.explanationInputs.incomeInWindow[0].name).toBe("Weekly Job");
  });

  it("handles a biweekly pay date 14 days out", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 0,
      safetyFloor: 0,
      incomeSources: [income({ take_home_amount: 800, next_pay_date: "2024-01-15" })],
      expenses: [],
      debts: [],
    });
    expect(result.daysUntilPayday).toBe(14);
    expect(result.availableCash).toBe(800);
  });

  it("handles a monthly pay date roughly 30 days out", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 0,
      safetyFloor: 0,
      incomeSources: [income({ take_home_amount: 3000, next_pay_date: "2024-01-31" })],
      expenses: [],
      debts: [],
    });
    expect(result.daysUntilPayday).toBe(30);
    expect(result.availableCash).toBe(3000);
  });

  it("prorates a variable essential expense (no due_day) by days until payday", () => {
    // Spec example: $600/month food budget, 10 days until payday.
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 0,
      safetyFloor: 0,
      incomeSources: [income({ next_pay_date: "2024-01-11" })], // 10 days
      expenses: [{ name: "Food", amount: 600, frequency: "monthly", due_day: null, is_essential: true }],
      debts: [],
    });
    expect(result.daysUntilPayday).toBe(10);
    const expected = (600 / (365 / 12)) * 10;
    expect(result.variableExpenseReserve).toBeCloseTo(expected, 6);
    expect(result.essentialReserve).toBe(0);
  });

  it("counts a fixed essential expense due before payday and excludes one due after payday", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 1000,
      safetyFloor: 0,
      incomeSources: [income({ next_pay_date: "2024-01-08" })], // window: Jan 1 - Jan 8
      expenses: [
        { name: "Due Before", amount: 50, frequency: "monthly", due_day: 5, is_essential: true },
        { name: "Due After", amount: 999, frequency: "monthly", due_day: 20, is_essential: true },
      ],
      debts: [],
    });
    expect(result.essentialReserve).toBe(50);
    expect(result.explanationInputs.essentialBills.map((b) => b.name)).toEqual(["Due Before"]);
  });

  it("counts a debt minimum payment due before payday", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 1000,
      safetyFloor: 0,
      incomeSources: [income({ next_pay_date: "2024-01-08" })],
      expenses: [],
      debts: [{ name: "Card A", minimum_payment: 75, due_day: 5, status: "active" }],
    });
    expect(result.minimumDebtReserve).toBe(75);
    expect(result.excludedDebts).toHaveLength(0);
  });

  it("excludes a debt with no due_day from the reserve and reports it separately", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 1000,
      safetyFloor: 0,
      incomeSources: [income({ next_pay_date: "2024-01-08" })],
      expenses: [],
      debts: [{ name: "No Due Date Card", minimum_payment: 75, due_day: null, status: "active" }],
    });
    expect(result.minimumDebtReserve).toBe(0);
    expect(result.excludedDebts).toHaveLength(1);
    expect(result.excludedDebts[0].name).toBe("No Due Date Card");
  });

  it("handles no debts at all", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 500,
      safetyFloor: 0,
      incomeSources: [income()],
      expenses: [],
      debts: [],
    });
    expect(result.minimumDebtReserve).toBe(0);
    expect(result.excludedDebts).toEqual([]);
  });

  it("handles no expenses at all", () => {
    const result = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 500,
      safetyFloor: 0,
      incomeSources: [income()],
      expenses: [],
      debts: [],
    });
    expect(result.essentialReserve).toBe(0);
    expect(result.variableExpenseReserve).toBe(0);
  });

  it("flags isPaydayInPast and clamps the window to 0 days when next_pay_date has already passed", () => {
    const result = computeSafeToPay({
      today: TODAY, // Jan 1, 2024
      currentAvailableCash: 0,
      safetyFloor: 0,
      incomeSources: [income({ take_home_amount: 500, next_pay_date: "2023-12-30" })], // 2 days ago
      expenses: [{ name: "Food", amount: 600, frequency: "monthly", due_day: null, is_essential: true }],
      debts: [],
    });
    expect(result.isPaydayInPast).toBe(true);
    expect(result.daysUntilPayday).toBe(0);
    // A stale window must never fabricate a $0 essential reserve as if it were real —
    // the caller is expected to check isPaydayInPast and warn instead of trusting this.
    expect(result.variableExpenseReserve).toBe(0);
  });

  it("does not flag isPaydayInPast when the payday is today or in the future", () => {
    const today = computeSafeToPay({
      today: TODAY,
      currentAvailableCash: 0,
      safetyFloor: 0,
      incomeSources: [income({ next_pay_date: "2024-01-01" })],
      expenses: [],
      debts: [],
    });
    expect(today.isPaydayInPast).toBe(false);
  });

  it("throws when there are no active income sources with a next_pay_date", () => {
    expect(() =>
      computeSafeToPay({
        today: TODAY,
        currentAvailableCash: 500,
        safetyFloor: 0,
        incomeSources: [],
        expenses: [],
        debts: [],
      })
    ).toThrow();
  });
});

describe("resolveNextPayDate", () => {
  it("returns null when there are no active sources", () => {
    expect(resolveNextPayDate([])).toBeNull();
    expect(resolveNextPayDate([income({ is_active: false })])).toBeNull();
  });

  it("returns the earliest date among multiple active sources", () => {
    const result = resolveNextPayDate([
      income({ next_pay_date: "2024-02-01" }),
      income({ next_pay_date: "2024-01-15" }),
    ]);
    expect(result.getFullYear()).toBe(2024);
    expect(result.getMonth()).toBe(0);
    expect(result.getDate()).toBe(15);
  });
});

describe("nextOccurrenceOfDueDay", () => {
  it("returns the same month's date if it hasn't passed yet", () => {
    const result = nextOccurrenceOfDueDay(15, new Date(2024, 0, 1));
    expect(result).toEqual(new Date(2024, 0, 15));
  });

  it("rolls to next month if the day already passed", () => {
    const result = nextOccurrenceOfDueDay(1, new Date(2024, 0, 15));
    expect(result).toEqual(new Date(2024, 1, 1));
  });

  it("treats today as due (inclusive)", () => {
    const result = nextOccurrenceOfDueDay(1, new Date(2024, 0, 1));
    expect(result).toEqual(new Date(2024, 0, 1));
  });

  it("clamps to the last day of a shorter month (due_day=31 in February)", () => {
    const result = nextOccurrenceOfDueDay(31, new Date(2024, 1, 1)); // Feb 2024 (leap year, 29 days)
    expect(result).toEqual(new Date(2024, 1, 29));
  });
});

describe("dailyRateForFrequency", () => {
  it("computes weekly/biweekly/monthly rates", () => {
    expect(dailyRateForFrequency(700, "weekly")).toBeCloseTo(100, 6);
    expect(dailyRateForFrequency(700, "biweekly")).toBeCloseTo(50, 6);
    expect(dailyRateForFrequency(600, "monthly")).toBeCloseTo(600 / (365 / 12), 6);
  });

  it("returns 0 for irregular frequency (cannot be projected)", () => {
    expect(dailyRateForFrequency(600, "irregular")).toBe(0);
  });
});
