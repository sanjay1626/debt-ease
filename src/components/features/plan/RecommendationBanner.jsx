const STRATEGY_LABELS = {
  avalanche: "Avalanche",
  snowball: "Snowball",
  breathing_room: "Breathing Room",
};

export function RecommendationBanner({ recommendation }) {
  if (!recommendation.strategy) {
    return (
      <div className="rounded-2xl border border-rose-300 bg-rose-50 p-5">
        <div className="text-xs font-black uppercase tracking-widest text-rose-700 mb-2">No Extra Payment Recommended</div>
        {recommendation.reasons.map((r, i) => (
          <p key={i} className="text-sm text-brand-navy">{r}</p>
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-brand-blue/20 bg-brand-blue/5 p-5 space-y-2">
      <div className="text-xs font-semibold uppercase tracking-widest text-brand-gray">DebtEase recommends</div>
      <div className="text-xl font-black text-brand-navy">{STRATEGY_LABELS[recommendation.strategy] ?? recommendation.strategy}</div>

      {recommendation.reasons.length > 0 && (
        <div className="pt-2 space-y-1">
          <div className="text-xs font-bold uppercase tracking-widest text-brand-gray">Why</div>
          {recommendation.reasons.map((r, i) => (
            <p key={i} className="text-sm text-slate-600">{r}</p>
          ))}
        </div>
      )}

      {recommendation.tradeoffs.length > 0 && (
        <div className="pt-2 space-y-1">
          <div className="text-xs font-bold uppercase tracking-widest text-brand-gray">Tradeoff</div>
          {recommendation.tradeoffs.map((t, i) => (
            <p key={i} className="text-sm text-brand-gray">{t}</p>
          ))}
        </div>
      )}
    </div>
  );
}
