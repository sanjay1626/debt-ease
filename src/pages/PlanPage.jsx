import { useCallback, useEffect, useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useAuth } from "../hooks/useAuth";
import { listDebts } from "../services/debtService";
import { compareStrategies, recommendStrategy } from "../engine/strategyEngine";
import { sum } from "../engine/payoffEngine";
import { LoadingState } from "../components/ui/LoadingState";
import { ErrorBanner } from "../components/ui/ErrorBanner";
import { EmptyState } from "../components/ui/EmptyState";
import { InputField, inputCls } from "../components/ui/InputField";
import { ChartTooltipContent } from "../components/ui/ChartTooltipContent";
import { RecommendationBanner } from "../components/features/plan/RecommendationBanner";
import { StrategyComparisonCard } from "../components/features/plan/StrategyComparisonCard";
import { MonthlyAllocationBreakdown } from "../components/features/plan/MonthlyAllocationBreakdown";
import { fmt } from "../utils/format";

const STRATEGIES = [
  { key: "avalanche", label: "Avalanche", description: "Highest APR first — minimizes total interest." },
  { key: "snowball", label: "Snowball", description: "Lowest balance first — faster early wins." },
  { key: "breathing_room", label: "Breathing Room", description: "Frees up required monthly minimums soonest." },
];

export default function PlanPage() {
  const { user } = useAuth();
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [budgetInput, setBudgetInput] = useState("");
  const [selectedStrategy, setSelectedStrategy] = useState("avalanche");

  const fetchDebts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listDebts(user.id);
      const active = data.filter((d) => d.status !== "paid_off" && d.status !== "closed");
      setDebts(active);
      const totalMinimums = Math.round(sum(active, (d) => Number(d.minimum_payment)) * 100) / 100;
      setBudgetInput(totalMinimums > 0 ? String(totalMinimums) : "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    fetchDebts();
  }, [fetchDebts]);

  const totalMinimums = useMemo(() => Math.round(sum(debts, (d) => Number(d.minimum_payment)) * 100) / 100, [debts]);
  const monthlyBudget = Number(budgetInput) || 0;

  const comparisons = useMemo(() => {
    if (debts.length === 0 || monthlyBudget <= 0) return null;
    return compareStrategies({ debts, monthlyBudget });
  }, [debts, monthlyBudget]);

  const recommendation = useMemo(() => {
    if (!comparisons) return null;
    return recommendStrategy({ comparisons, totalMinimums, monthlyBudget });
  }, [comparisons, totalMinimums, monthlyBudget]);

  useEffect(() => {
    if (recommendation?.strategy) setSelectedStrategy(recommendation.strategy);
  }, [recommendation?.strategy]);

  const chartData = useMemo(() => {
    if (!comparisons || !comparisons[selectedStrategy]?.feasible) return [];
    return comparisons[selectedStrategy].planRows.map((r) => ({ month: r.month, balance: r.totalBalance }));
  }, [comparisons, selectedStrategy]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-black uppercase tracking-widest text-brand-navy">Payoff Plan</h1>
        <p className="text-xs text-brand-gray mt-1">Compare strategies and see which debt your extra budget should go toward.</p>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <LoadingState label="Loading your debts…" />
      ) : debts.length === 0 ? (
        <EmptyState
          icon="🧭"
          title="Add debts to build a plan"
          description="Once you have debts tracked, DebtEase can compare payoff strategies and recommend one based on your budget."
        />
      ) : (
        <>
          <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
            <InputField label="Monthly Budget" htmlFor="plan-budget">
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-gray text-sm font-bold">$</span>
                <input
                  id="plan-budget"
                  className={inputCls + " pl-7"}
                  type="number"
                  min="0"
                  step="0.01"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                />
              </div>
            </InputField>
            <p className="text-xs text-brand-gray mt-2">
              Total you plan to put toward debt each month (minimums + extra). Defaults to your minimums total ({fmt(totalMinimums)}) —
              raise it to see how extra payments change your payoff. This is separate from your per-paycheck Safe-to-Pay figure on the
              dashboard, since that's a per-pay-period number and this is a monthly plan you set yourself.
            </p>
          </div>

          {!comparisons || monthlyBudget < totalMinimums ? (
            <RecommendationBanner
              recommendation={{
                strategy: null,
                reasons: [
                  monthlyBudget <= 0
                    ? "Enter a monthly budget to compare strategies."
                    : `Your monthly budget (${fmt(monthlyBudget)}) doesn't cover your total minimums (${fmt(totalMinimums)}), so no extra payment can be safely recommended.`,
                ],
                tradeoffs: [],
              }}
            />
          ) : (
            <>
              <RecommendationBanner recommendation={recommendation} />

              <MonthlyAllocationBreakdown
                strategyLabel={STRATEGIES.find((s) => s.key === selectedStrategy)?.label}
                monthlyBudget={monthlyBudget}
                firstMonthRow={comparisons[selectedStrategy]?.planRows?.[0]}
                debts={debts}
              />

              <div className="grid gap-3 sm:grid-cols-3">
                {STRATEGIES.map((s) => (
                  <StrategyComparisonCard
                    key={s.key}
                    label={s.label}
                    description={s.description}
                    comparison={comparisons[s.key]}
                    isRecommended={recommendation.strategy === s.key}
                    isSelected={selectedStrategy === s.key}
                    onSelect={() => setSelectedStrategy(s.key)}
                  />
                ))}
              </div>

              {chartData.length > 0 && (
                <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5">
                  <h2 className="text-sm font-black uppercase tracking-widest text-brand-navy mb-3">
                    {STRATEGIES.find((s) => s.key === selectedStrategy)?.label} — Balance Over Time
                  </h2>
                  <div className="rounded-xl border border-brand-navy/8 bg-brand-light p-4">
                    <div className="h-56">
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
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
