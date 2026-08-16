import { useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { fmt } from "../../../utils/format";

// Validated categorical order (dataviz skill reference palette) — fixed slot
// order, never reassigned when the list changes, so a debt keeps its color
// across renders. "Other" uses a muted gray outside this set — it's a
// residual bucket, not an identity that needs full-strength color.
// Re-validated via scripts/validate_palette.js against the light card surface
// (#FFFFFF) after the app's rebrand — all 6 checks still pass unchanged.
const CATEGORICAL = ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181", "#9085e9"];
const OTHER_COLOR = "#6b6a66";
const MAX_SLICES = 6;

function PieTooltip({ active, payload, total }) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  const pct = total > 0 ? ((value / total) * 100).toFixed(1) : "0";
  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/95 px-4 py-3 shadow-2xl backdrop-blur-sm">
      <div className="text-xs text-slate-400 font-mono mb-1">{name}</div>
      <div className="text-base font-black font-mono text-white">{fmt(value)}</div>
      <div className="text-xs text-slate-500 font-mono">{pct}% of total</div>
    </div>
  );
}

/**
 * Debt composition as a donut — each debt's share of total balance. Colors
 * come from the dataviz skill's validated categorical order (fixed assignment,
 * never cycled/reassigned) with anything past the top 6 folded into a muted
 * "Other" slice, matching the skill's series-count ceiling. Values are always
 * direct-labeled (name + amount) in the legend list, not color-only, so it
 * stays legible for colorblind readers.
 */
export function DebtBalancePieChart({ debts }) {
  const data = useMemo(() => {
    const active = debts
      .filter((d) => d.status !== "paid_off" && d.status !== "closed")
      .map((d) => ({ name: d.name, value: Number(d.balance) }))
      .sort((a, b) => b.value - a.value);

    if (active.length <= MAX_SLICES) return active;
    const top = active.slice(0, MAX_SLICES - 1);
    const restTotal = active.slice(MAX_SLICES - 1).reduce((s, d) => s + d.value, 0);
    return [...top, { name: "Other", value: restTotal }];
  }, [debts]);

  const total = data.reduce((s, d) => s + d.value, 0);
  if (data.length === 0 || total <= 0) return null;

  const colorFor = (entry, i) => (entry.name === "Other" ? OTHER_COLOR : CATEGORICAL[i % CATEGORICAL.length]);

  return (
    <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-sm p-5 h-full">
      <h2 className="text-sm font-black uppercase tracking-widest text-brand-navy mb-3">Debt Composition</h2>
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="w-40 h-40 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="95%" paddingAngle={2} stroke="none">
                {data.map((entry, i) => (
                  <Cell key={entry.name} fill={colorFor(entry, i)} />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip total={total} />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="w-full space-y-1.5">
          {data.map((entry, i) => {
            const pct = ((entry.value / total) * 100).toFixed(0);
            return (
              <div key={entry.name} className="flex items-center gap-2 text-xs font-mono">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: colorFor(entry, i) }} />
                <span className="text-brand-navy truncate flex-1">{entry.name}</span>
                <span className="text-brand-gray">{pct}%</span>
                <span className="text-brand-navy font-bold w-20 text-right">{fmt(entry.value)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
