import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp } from "lucide-react";
import { fmt } from "../../../utils/format";

function formatPayDate(date) {
  return date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}

function formatShortDate(date) {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function Metric({ label, value, tone = "neutral" }) {
  const valueColor = {
    neutral: "text-brand-navy",
    warn: "text-amber-600",
    good: "text-brand-teal",
  }[tone];
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-widest text-brand-gray mb-1">{label}</div>
      <div className={`text-xl font-black font-mono tabular-nums ${valueColor}`}>{value}</div>
    </div>
  );
}

function LineItemGroup({ title, items, renderRight, emptyText }) {
  if (!items || items.length === 0) {
    return emptyText ? (
      <div>
        <div className="text-xs font-bold uppercase tracking-widest text-brand-gray mb-1">{title}</div>
        <div className="text-xs text-brand-gray">{emptyText}</div>
      </div>
    ) : null;
  }
  return (
    <div>
      <div className="text-xs font-bold uppercase tracking-widest text-brand-gray mb-1">{title}</div>
      <div className="space-y-1">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-600">{item.name}</span>
            <span className="text-brand-gray">{renderRight(item)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SafeToPayBreakdown({ result }) {
  const [open, setOpen] = useState(false);
  const { explanationInputs, excludedDebts } = result;

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-xs text-brand-gray hover:text-brand-navy transition-colors font-mono"
      >
        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        {open ? "Hide breakdown" : "What's this based on?"}
      </button>

      {open && (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 rounded-xl border border-brand-navy/10 bg-brand-light p-4">
          <LineItemGroup
            title="Income arriving"
            items={explanationInputs.incomeInWindow}
            renderRight={(i) => fmt(i.amount)}
            emptyText="None"
          />
          <LineItemGroup
            title="Essential bills due"
            items={explanationInputs.essentialBills}
            renderRight={(i) => `${fmt(i.amount)} · ${formatShortDate(i.dueDate)}`}
            emptyText="None due before payday"
          />
          <LineItemGroup
            title="Debt minimums due"
            items={explanationInputs.debtMinimums}
            renderRight={(i) => `${fmt(i.amount)} · ${formatShortDate(i.dueDate)}`}
            emptyText="None due before payday"
          />
          <LineItemGroup
            title="Variable essentials (prorated)"
            items={explanationInputs.variableExpenses}
            renderRight={(i) => fmt(i.prorated)}
            emptyText="None"
          />
          {excludedDebts?.length > 0 && (
            <div className="sm:col-span-2 pt-2 border-t border-brand-navy/10">
              <div className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-1">
                Not reserved for (no due date set)
              </div>
              <div className="space-y-1">
                {excludedDebts.map((d) => (
                  <div key={d.id ?? d.name} className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-600">{d.name}</span>
                    <span className="text-amber-600">{fmt(d.minimum_payment)}/mo min</span>
                  </div>
                ))}
              </div>
              <Link to="/app/debts" className="text-xs text-brand-blue hover:text-brand-navy underline mt-1 inline-block">
                Add due dates →
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StalePaydayWarning({ nextPayDate }) {
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">
      <span className="font-bold">Next Payday ({formatShortDate(nextPayDate)}) has already passed.</span>{" "}
      Every number below is unreliable until you update it — essentials and debt minimums are showing as $0 because the
      calculation window is empty. <Link to="/app/income" className="underline font-bold">Update your next payday →</Link>
    </div>
  );
}

export function MoneyUntilPaydayCard({ result }) {
  const excludedCount = result.excludedDebts?.length ?? 0;
  const excludedDebtsNotice = `${excludedCount} debt${excludedCount !== 1 ? "s" : ""} ${excludedCount !== 1 ? "have" : "has"} no due date set`;

  if (result.status === "SHORTFALL") {
    return (
      <div className="rounded-2xl border border-rose-300 bg-rose-50 p-6 space-y-4">
        {result.isPaydayInPast && <StalePaydayWarning nextPayDate={result.nextPayDate} />}
        <div>
          <div className="text-xs font-black uppercase tracking-widest text-rose-700 mb-1">Shortfall</div>
          <p className="text-sm text-brand-navy leading-relaxed">
            You currently do not have enough planned cash to cover your protected essentials and all listed debt minimum payments.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Metric label="Available" value={fmt(result.availableCash)} />
          <Metric label="Essentials + Minimums" value={fmt(result.essentialReserve + result.minimumDebtReserve + result.variableExpenseReserve)} />
          <Metric label="Shortfall" value={fmt(result.shortfall)} tone="warn" />
          <Metric label="Next Payday" value={formatPayDate(result.nextPayDate)} />
        </div>
        {excludedCount > 0 && (
          <p className="text-xs text-amber-600">
            {excludedDebtsNotice} and aren&apos;t included above — the real shortfall could be larger. <Link to="/app/debts" className="underline">Add due dates →</Link>
          </p>
        )}
        <SafeToPayBreakdown result={result} />
      </div>
    );
  }

  const safeToPayTone = result.status === "SAFE" ? "good" : "warn";

  return (
    <div className="rounded-2xl border border-brand-blue/20 bg-brand-blue/5 p-6 space-y-5">
      {result.isPaydayInPast && <StalePaydayWarning nextPayDate={result.nextPayDate} />}
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-brand-gray mb-1">Next Payday</div>
        <div className="text-lg font-black text-brand-navy">{formatPayDate(result.nextPayDate)}</div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Metric label="Available" value={fmt(result.availableCash)} />
        <Metric label="Protected for Essentials" value={fmt(result.essentialReserve + result.variableExpenseReserve)} />
        <Metric label="Debt Minimums Due" value={fmt(result.minimumDebtReserve)} />
        <Metric label="Safety Floor" value={fmt(result.safetyFloor)} />
      </div>

      <div className="rounded-xl border border-brand-navy/10 bg-brand-light p-4">
        <div className="text-xs font-black uppercase tracking-widest text-brand-gray mb-1">Safe to Pay</div>
        <div className={`text-4xl font-black font-mono tabular-nums ${safeToPayTone === "good" ? "text-brand-teal" : "text-amber-600"}`}>
          {fmt(result.safeExtra)}
        </div>
        {result.status === "TIGHT" && (
          <p className="text-xs text-brand-gray mt-2">Your essentials and minimums are covered, but there's nothing extra to put toward debt this pay period.</p>
        )}
      </div>

      {excludedCount > 0 && (
        <p className="text-xs text-amber-600">
          {excludedDebtsNotice} and aren&apos;t reserved for — Safe-to-Pay may be overstated. <Link to="/app/debts" className="underline">Add due dates →</Link>
        </p>
      )}

      <SafeToPayBreakdown result={result} />
    </div>
  );
}
