export function StatCard({ icon, label, value, sub, tone = "neutral", className = "" }) {
  const accent = {
    good: "border-brand-teal/30 bg-brand-teal/5",
    warn: "border-amber-400/40 bg-amber-50",
    info: "border-brand-blue/30 bg-brand-blue/5",
    neutral: "border-brand-navy/10 bg-white",
  }[tone];

  const valueColor = {
    good: "text-brand-teal",
    warn: "text-amber-600",
    info: "text-brand-blue",
    neutral: "text-brand-navy",
  }[tone];

  return (
    <div className={`rounded-2xl border p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${accent} ${className}`}>
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand-gray mb-3">
        {icon}
        <span>{label}</span>
      </div>
      <div className={`text-2xl font-black font-mono tabular-nums leading-none ${valueColor}`}>{value}</div>
      {sub && <div className="text-xs text-brand-gray mt-2 font-mono">{sub}</div>}
    </div>
  );
}
