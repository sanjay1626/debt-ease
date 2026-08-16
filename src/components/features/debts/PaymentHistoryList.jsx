import { useCallback, useEffect, useState } from "react";
import { listPaymentsForDebt } from "../../../services/paymentService";
import { fmt, formatDate } from "../../../utils/format";
import { ErrorBanner } from "../../ui/ErrorBanner";

const TYPE_LABELS = {
  minimum: "Minimum",
  extra: "Extra",
  manual: "Manual",
};

export function PaymentHistoryList({ debtId, open, refreshKey }) {
  const [payments, setPayments] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listPaymentsForDebt(debtId);
      setPayments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debtId]);

  useEffect(() => {
    if (open) fetchPayments();
  }, [open, refreshKey, fetchPayments]);

  if (!open) return null;

  return (
    <div className="mt-3 rounded-xl border border-brand-navy/10 bg-white p-4">
      {loading && <div className="text-xs text-brand-gray font-mono">Loading payment history…</div>}
      <ErrorBanner message={error} />
      {!loading && !error && payments?.length === 0 && (
        <div className="text-xs text-brand-gray">No payments recorded yet.</div>
      )}
      {!loading && !error && payments?.length > 0 && (
        <div className="space-y-1.5">
          {payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between text-xs font-mono gap-2">
              <span className="text-brand-gray shrink-0">{formatDate(p.payment_date)}</span>
              {p.payment_type && (
                <span className="text-brand-gray uppercase tracking-widest text-[10px] shrink-0">
                  {TYPE_LABELS[p.payment_type] ?? p.payment_type}
                </span>
              )}
              {p.notes && <span className="text-brand-gray truncate flex-1">{p.notes}</span>}
              <span className="text-brand-teal font-bold ml-auto">{fmt(p.amount)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
