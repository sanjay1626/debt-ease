import { fmt } from "../../../utils/format";

/**
 * Answers "where does the money actually go" for the selected strategy's
 * very next month — the concrete, actionable counterpart to the multi-year
 * summary numbers on the strategy comparison cards.
 */
export function MonthlyAllocationBreakdown({ strategyLabel, monthlyBudget, firstMonthRow, debts }) {
  if (!firstMonthRow) return null;

  const rows = Object.entries(firstMonthRow.perCard)
    .map(([name, totalPaid]) => {
      const debt = debts.find((d) => d.name === name);
      const min = debt ? Number(debt.minimum_payment) : 0;
      const extra = Math.max(0, totalPaid - min);
      return { name, totalPaid, min, extra };
    })
    .sort((a, b) => b.totalPaid - a.totalPaid);

  return (
    <div className="rounded-2xl border border-brand-teal/20 bg-brand-teal/5 p-5">
      <h2 className="text-sm font-black uppercase tracking-widest text-brand-navy mb-1">This Month's Payments</h2>
      <p className="text-xs text-brand-gray mb-4">
        Under {strategyLabel}, here's exactly where your {fmt(monthlyBudget)}/mo goes right now.
      </p>

      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.name} className="flex items-center justify-between rounded-lg border border-brand-navy/8 bg-white px-3 py-2.5">
            <span className="text-sm font-bold text-brand-navy">{r.name}</span>
            <span className="text-right font-mono">
              <span className="text-brand-navy font-bold">{fmt(r.totalPaid)}</span>
              {r.extra > 0.01 ? (
                <span className="block text-xs text-brand-gray">min {fmt(r.min)} + extra <span className="text-brand-teal">{fmt(r.extra)}</span></span>
              ) : (
                <span className="block text-xs text-brand-gray">minimum only</span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
