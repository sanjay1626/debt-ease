import { useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { simulate, deepCopyCards, sum, eps } from "../../../engine/payoffEngine";
import { fmt } from "../../../utils/format";
import { addMonthsToToday } from "../../../utils/date";
import { ChartTooltipContent } from "../../ui/ChartTooltipContent";
import { StatCard } from "../../ui/StatCard";
import { CalendarDays, TrendingDown } from "lucide-react";

const MAX_MONTHS = 240;

/**
 * Forward-looking projection only — "if you keep paying just the minimums,
 * here's how your real debts decline." Deliberately does not layer in extra
 * payments or a payoff strategy (avalanche/snowball/etc aren't built yet) so
 * this doesn't imply a recommendation that doesn't exist. Once payments are
 * recorded, the underlying balances (and this chart) reflect real progress.
 */
export function DebtPayoffChart({ debts }) {
  const cards = useMemo(
    () =>
      debts
        .filter((d) => d.status !== "paid_off" && d.status !== "closed")
        .map((d) => ({ name: d.name, balance: Number(d.balance), apr: Number(d.apr), min: Number(d.minimum_payment) })),
    [debts]
  );

  const minsSum = sum(cards, (c) => c.min);

  const sim = useMemo(() => {
    if (cards.length === 0 || minsSum <= 0) return null;
    return simulate(deepCopyCards(cards), minsSum, MAX_MONTHS, "minOnly", "");
  }, [cards, minsSum]);

  if (debts.every((d) => d.status === "paid_off")) {
    return (
      <div className="rounded-2xl border border-brand-teal/30 bg-brand-teal/5 p-6 text-center">
        <div className="text-3xl mb-2">🎉</div>
        <div className="text-sm font-bold text-brand-teal">All tracked debts are paid off!</div>
      </div>
    );
  }

  if (!sim) {
    return null;
  }

  const chartData = sim.planRows.map((r) => ({ month: r.month, balance: r.totalBalance }));
  const paysOffInHorizon = sim.endingBalance <= eps;
  const payoffDate = paysOffInHorizon ? addMonthsToToday(sim.months) : null;

  return (
    <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5 space-y-4">
      <div>
        <h2 className="text-sm font-black uppercase tracking-widest text-brand-navy">Payoff Projection</h2>
        <p className="text-xs text-brand-gray mt-0.5">
          If you pay only the minimums on your current debts — record payments to track your real progress against this.
        </p>
      </div>

      {!paysOffInHorizon && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          At minimum payments only, at least one debt is not projected to be paid off within {Math.round(MAX_MONTHS / 12)} years — interest is accruing faster than the minimum reduces the balance. Paying more than the minimum is necessary to pay this off.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          icon={<CalendarDays className="w-3.5 h-3.5" />}
          label="Est. Payoff Date"
          value={paysOffInHorizon ? payoffDate : "Not within 20 yrs"}
          sub={paysOffInHorizon ? `${sim.months} months` : "at minimums only"}
          tone={paysOffInHorizon ? "info" : "warn"}
        />
        <StatCard icon={<TrendingDown className="w-3.5 h-3.5" />} label={`Est. Interest (${sim.months}mo)`} value={fmt(sim.totalInterest)} tone="warn" />
      </div>

      <div className="rounded-xl border border-brand-navy/8 bg-brand-light p-4">
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(16,42,67,0.08)" />
              <XAxis
                dataKey="month"
                tick={{ fill: "#486581", fontSize: 10, fontFamily: "monospace" }}
                tickLine={false}
                axisLine={{ stroke: "rgba(16,42,67,0.12)" }}
                tickMargin={8}
              />
              <YAxis
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                tick={{ fill: "#486581", fontSize: 10, fontFamily: "monospace" }}
                tickLine={false}
                axisLine={false}
                width={45}
              />
              <Tooltip content={<ChartTooltipContent />} />
              <Line type="monotone" dataKey="balance" stroke="#2F80ED" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
