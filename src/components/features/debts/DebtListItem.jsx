import { useState } from "react";
import { Pencil, Trash2, Banknote, History, ChevronDown, ChevronUp } from "lucide-react";
import { fmt } from "../../../utils/format";
import { DebtForm } from "./DebtForm";
import { RecordPaymentForm } from "./RecordPaymentForm";
import { PaymentHistoryList } from "./PaymentHistoryList";
import { DeleteConfirm } from "../../ui/DeleteConfirm";

const DEBT_TYPE_LABELS = {
  credit_card: "Credit Card",
  personal_loan: "Personal Loan",
  auto_loan: "Auto Loan",
  student_loan: "Student Loan",
  medical: "Medical",
  other: "Other",
};

export function DebtListItem({ debt, onUpdate, onDelete, onRecordPayment, savingId, deletingId }) {
  const [mode, setMode] = useState("view"); // 'view' | 'editing' | 'paying' | 'deleting'
  const [historyOpen, setHistoryOpen] = useState(false);
  const [paymentVersion, setPaymentVersion] = useState(0);
  const isSaving = savingId === debt.id;
  const isDeleting = deletingId === debt.id;
  const isPaidOff = debt.status === "paid_off";

  if (mode === "editing") {
    return (
      <div className="rounded-xl border border-brand-blue/30 bg-brand-blue/5 p-3">
        <DebtForm
          initialValues={{
            name: debt.name,
            debt_type: debt.debt_type,
            balance: String(debt.balance),
            apr: String(debt.apr),
            minimum_payment: String(debt.minimum_payment),
            due_day: debt.due_day == null ? "" : String(debt.due_day),
            credit_limit: debt.credit_limit == null ? "" : String(debt.credit_limit),
          }}
          submitting={isSaving}
          submitLabel="Save Changes"
          onCancel={() => setMode("view")}
          onSubmit={async (values) => {
            await onUpdate(debt.id, values);
            setMode("view");
          }}
        />
      </div>
    );
  }

  if (mode === "deleting") {
    return (
      <DeleteConfirm
        label={debt.name}
        deleting={isDeleting}
        onCancel={() => setMode("view")}
        onConfirm={() => onDelete(debt.id)}
      />
    );
  }

  if (mode === "paying") {
    return (
      <div className="rounded-xl border border-brand-teal/30 bg-brand-teal/5 p-3">
        <RecordPaymentForm
          debt={debt}
          submitting={isSaving}
          onCancel={() => setMode("view")}
          onSubmit={async (values) => {
            await onRecordPayment(debt, values);
            setPaymentVersion((v) => v + 1);
            setMode("view");
          }}
        />
      </div>
    );
  }

  return (
    <div className={`rounded-xl border p-3 ${isPaidOff ? "border-brand-teal/20 bg-brand-teal/5" : "border-brand-navy/8 bg-brand-light"}`}>
      <div className="flex items-center justify-between mb-2">
        <div>
          <span className="text-sm font-bold text-brand-navy">{debt.name}</span>
          <span className="ml-2 text-xs text-brand-gray font-mono">{DEBT_TYPE_LABELS[debt.debt_type] ?? debt.debt_type}</span>
          {isPaidOff && <span className="ml-2 text-xs text-brand-teal font-bold">PAID OFF 🎉</span>}
        </div>
        <div className="flex items-center gap-1">
          {!isPaidOff && (
            <button
              onClick={() => setMode("paying")}
              disabled={isDeleting}
              aria-label={`Record payment for ${debt.name}`}
              className="text-brand-gray hover:text-brand-teal transition-colors p-1 disabled:opacity-50"
            >
              <Banknote className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => setMode("editing")}
            disabled={isDeleting}
            aria-label={`Edit ${debt.name}`}
            className="text-brand-gray hover:text-brand-blue transition-colors p-1 disabled:opacity-50"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setMode("deleting")}
            disabled={isDeleting}
            aria-label={`Delete ${debt.name}`}
            className="text-brand-gray hover:text-rose-600 transition-colors p-1 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-1 text-xs font-mono">
        <div>
          <div className="text-brand-gray">Balance</div>
          <div className="text-amber-600 font-bold">{fmt(debt.balance)}</div>
        </div>
        <div>
          <div className="text-brand-gray">APR</div>
          <div className="text-rose-600 font-bold">{Number(debt.apr).toFixed(2)}%</div>
        </div>
        <div>
          <div className="text-brand-gray">Min/mo</div>
          <div className="text-slate-600 font-bold">{fmt(debt.minimum_payment)}</div>
        </div>
        <div>
          <div className="text-brand-gray">Due Day</div>
          <div className={debt.due_day == null ? "text-amber-600 font-bold" : "text-slate-600 font-bold"}>
            {debt.due_day ?? "Not set"}
          </div>
        </div>
      </div>
      <button
        onClick={() => setHistoryOpen((v) => !v)}
        className="mt-3 flex items-center gap-1 text-[11px] text-brand-gray hover:text-brand-navy transition-colors font-mono"
      >
        <History className="w-3 h-3" />
        Payment History
        {historyOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      <PaymentHistoryList debtId={debt.id} open={historyOpen} refreshKey={paymentVersion} />
    </div>
  );
}
