import { fmt } from "../../utils/format";

export function ChartTooltipContent({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/95 px-4 py-3 shadow-2xl backdrop-blur-sm">
      <div className="text-xs text-slate-400 font-mono mb-1">Month {label}</div>
      <div className="text-base font-black font-mono text-cyan-400">{fmt(payload[0]?.value)}</div>
    </div>
  );
}
