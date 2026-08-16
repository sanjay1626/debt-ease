import { fmt } from "../../../utils/format";
import { addMonthsToToday } from "../../../utils/date";
import { eps } from "../../../engine/payoffEngine";

export function StrategyComparisonCard({ label, description, comparison, isRecommended, isSelected, onSelect }) {
  if (!comparison.feasible) {
    return (
      <div className="rounded-xl border border-brand-navy/8 bg-brand-light p-4">
        <div className="text-xs font-black uppercase tracking-widest text-brand-gray mb-1">{label}</div>
        <div className="text-xs text-amber-600">Not feasible at this budget.</div>
      </div>
    );
  }

  const paysOffInHorizon = comparison.endingBalance <= eps;

  return (
    <button
      onClick={onSelect}
      className={`text-left w-full rounded-xl border p-4 transition-all ${
        isSelected ? "border-brand-blue/40 bg-brand-blue/10" : "border-brand-navy/8 bg-white hover:bg-brand-light"
      }`}
    >
      <div className="flex items-center justify-between mb-1">
        <div className="text-xs font-black uppercase tracking-widest text-brand-navy">{label}</div>
        {isRecommended && (
          <span className="text-xs font-bold text-brand-teal border border-brand-teal/30 bg-brand-teal/10 rounded-full px-2 py-0.5">
            Recommended
          </span>
        )}
      </div>
      <p className="text-xs text-brand-gray mb-3">{description}</p>

      {!paysOffInHorizon && (
        <p className="text-xs text-rose-600 mb-2">Not projected to be paid off within 20 years at this budget.</p>
      )}

      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        <div>
          <div className="text-brand-gray">Payoff Date</div>
          <div className="text-brand-navy font-bold">{paysOffInHorizon ? addMonthsToToday(comparison.months) : "20+ years"}</div>
          <div className="text-brand-gray">{comparison.months} months</div>
        </div>
        <div>
          <div className="text-brand-gray">{paysOffInHorizon ? "Total Interest" : `Interest (${comparison.months}mo)`}</div>
          <div className="text-amber-600 font-bold">{fmt(comparison.totalInterest)}</div>
        </div>
        {comparison.firstPaidOff && (
          <div className="col-span-2 pt-1 border-t border-brand-navy/8">
            <div className="text-brand-gray">First Paid Off</div>
            <div className="text-brand-teal font-bold">
              {comparison.firstPaidOff.name} · {addMonthsToToday(comparison.firstPaidOff.month)}
            </div>
          </div>
        )}
      </div>
    </button>
  );
}
