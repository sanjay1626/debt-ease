import { useId, useState } from "react";
import { InputField, inputCls } from "../../ui/InputField";
import { fmt } from "../../../utils/format";

const PAYMENT_TYPES = [
  { value: "minimum", label: "Minimum" },
  { value: "extra", label: "Extra" },
  { value: "manual", label: "Manual" },
];

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function RecordPaymentForm({ debt, submitting, onSubmit, onCancel, initialAmount, initialType = "minimum" }) {
  const uid = useId();
  const [amount, setAmount] = useState(String(initialAmount ?? debt.minimum_payment ?? ""));
  const [paymentDate, setPaymentDate] = useState(todayIso());
  const [paymentType, setPaymentType] = useState(initialType);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const amountNum = Number(amount);
  const resultingBalance = Number.isFinite(amountNum) ? Math.max(0, Number(debt.balance) - amountNum) : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (amount === "" || isNaN(amountNum) || amountNum <= 0) {
      setError("Enter a payment amount greater than $0.");
      return;
    }
    if (!paymentDate) {
      setError("Enter a payment date.");
      return;
    }

    try {
      await onSubmit({ amount: amountNum, payment_date: paymentDate, payment_type: paymentType, notes: notes.trim() || null });
    } catch {
      // Error already surfaced by the caller.
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      {error && <div role="alert" className="text-xs text-rose-600">{error}</div>}

      <div className="grid grid-cols-2 gap-2">
        <InputField label="Amount ($)" htmlFor={`${uid}-amount`}>
          <input
            id={`${uid}-amount`}
            className={inputCls}
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </InputField>
        <InputField label="Date" htmlFor={`${uid}-date`}>
          <input
            id={`${uid}-date`}
            className={inputCls}
            type="date"
            value={paymentDate}
            onChange={(e) => setPaymentDate(e.target.value)}
          />
        </InputField>
      </div>

      <InputField label="Type" htmlFor={`${uid}-type`}>
        <select
          id={`${uid}-type`}
          className={inputCls}
          value={paymentType}
          onChange={(e) => setPaymentType(e.target.value)}
        >
          {PAYMENT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </InputField>

      <InputField label="Notes (optional)" htmlFor={`${uid}-notes`}>
        <input
          id={`${uid}-notes`}
          className={inputCls}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional"
        />
      </InputField>

      {resultingBalance !== null && (
        <p className="text-xs text-brand-gray">
          New balance after this payment: <span className="text-slate-600 font-mono font-bold">{fmt(resultingBalance)}</span>
          {resultingBalance <= 0 && <span className="text-brand-teal font-bold"> — paid off! 🎉</span>}
        </p>
      )}

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 rounded-xl py-2.5 text-xs font-black uppercase tracking-widest text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: "linear-gradient(135deg, #14B8A6, #2F80ED)" }}
        >
          {submitting ? "Recording…" : "Record Payment"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-brand-gray border border-brand-navy/10 hover:text-brand-navy hover:bg-brand-light transition-all disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
