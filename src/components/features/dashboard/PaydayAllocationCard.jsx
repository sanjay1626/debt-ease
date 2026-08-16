import { useState } from "react";
import { Link } from "react-router-dom";
import { avalancheOrder } from "../../../engine/strategyEngine";
import { fmt } from "../../../utils/format";
import { RecordPaymentForm } from "../debts/RecordPaymentForm";
import { ErrorBanner } from "../../ui/ErrorBanner";

/**
 * Turns Safe-to-Pay's per-paycheck leftover into a concrete action: which
 * debt to send it to, right now — no monthly budget required. Defaults to
 * Avalanche ordering (same "safe default" the /app/plan recommendation
 * engine falls back to) since that only needs the debts list, not a budget.
 */
export function PaydayAllocationCard({ debts, safeExtra, onRecordPayment, saving, error }) {
  const [recording, setRecording] = useState(false);

  const activeDebts = debts
    .filter((d) => d.status !== "paid_off" && d.status !== "closed")
    .map((d) => ({ name: d.name, balance: Number(d.balance), apr: Number(d.apr), min: Number(d.minimum_payment) }));

  if (safeExtra <= 0 || activeDebts.length === 0) return null;

  const target = avalancheOrder(activeDebts)[0];
  const targetDebt = debts.find((d) => d.name === target.name);

  if (recording && targetDebt) {
    return (
      <div className="rounded-2xl border border-brand-teal/20 bg-brand-teal/5 p-5">
        <h2 className="text-sm font-black uppercase tracking-widest text-brand-navy mb-3">Record Payment to {targetDebt.name}</h2>
        <ErrorBanner message={error} />
        <RecordPaymentForm
          debt={targetDebt}
          submitting={saving}
          initialAmount={safeExtra}
          initialType="extra"
          onCancel={() => setRecording(false)}
          onSubmit={async (values) => {
            await onRecordPayment(targetDebt, values);
            setRecording(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-brand-teal/20 bg-brand-teal/5 p-5">
      <div className="text-xs font-semibold uppercase tracking-widest text-brand-gray mb-1">Put Your Extra Toward</div>
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-2xl font-black text-brand-navy">{target.name}</span>
        <span className="text-sm text-brand-gray font-mono">{target.apr.toFixed(2)}% APR</span>
      </div>
      <p className="text-xs text-brand-gray mb-4">
        Highest APR among your debts (Avalanche order) — minimizes interest. Prefer a different priority?{" "}
        <Link to="/app/plan" className="text-brand-blue hover:text-brand-navy underline">Compare strategies →</Link>
      </p>
      <button
        onClick={() => setRecording(true)}
        className="w-full rounded-xl py-2.5 text-xs font-black uppercase tracking-widest text-white transition-all hover:opacity-90"
        style={{ background: "linear-gradient(135deg, #14B8A6, #2F80ED)" }}
      >
        Record {fmt(safeExtra)} Payment →
      </button>
    </div>
  );
}
