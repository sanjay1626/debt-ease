import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { fmt } from "../../../utils/format";
import { IncomeForm } from "./IncomeForm";
import { DeleteConfirm } from "../../ui/DeleteConfirm";

const FREQUENCY_LABELS = {
  weekly: "Weekly",
  biweekly: "Biweekly",
  semimonthly: "Semimonthly",
  monthly: "Monthly",
  irregular: "Irregular",
};

function isStale(nextPayDate) {
  if (!nextPayDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = nextPayDate.split("-").map(Number);
  return new Date(y, m - 1, d) < today;
}

export function IncomeListItem({ income, onUpdate, onDelete, savingId, deletingId }) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const isSaving = savingId === income.id;
  const isDeleting = deletingId === income.id;
  const stale = isStale(income.next_pay_date);

  if (confirmingDelete) {
    return (
      <DeleteConfirm
        label={income.name}
        deleting={isDeleting}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => onDelete(income.id)}
      />
    );
  }

  if (editing) {
    return (
      <div className="rounded-xl border border-brand-blue/30 bg-brand-blue/5 p-3">
        <IncomeForm
          initialValues={{
            name: income.name,
            take_home_amount: String(income.take_home_amount),
            frequency: income.frequency,
            next_pay_date: income.next_pay_date,
          }}
          submitting={isSaving}
          submitLabel="Save Changes"
          onCancel={() => setEditing(false)}
          onSubmit={async (values) => {
            await onUpdate(income.id, values);
            setEditing(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-brand-navy/8 bg-brand-light p-3">
      <div className="flex items-center justify-between mb-2">
        <div>
          <span className="text-sm font-bold text-brand-navy">{income.name}</span>
          <span className="ml-2 text-xs text-brand-gray font-mono">{FREQUENCY_LABELS[income.frequency] ?? income.frequency}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setEditing(true)}
            disabled={isDeleting}
            aria-label={`Edit ${income.name}`}
            className="text-brand-gray hover:text-brand-blue transition-colors p-1 disabled:opacity-50"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setConfirmingDelete(true)}
            disabled={isDeleting}
            aria-label={`Delete ${income.name}`}
            className="text-brand-gray hover:text-rose-600 transition-colors p-1 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1 text-xs font-mono">
        <div>
          <div className="text-brand-gray">Take-Home</div>
          <div className="text-brand-teal font-bold">{fmt(income.take_home_amount)}</div>
        </div>
        <div>
          <div className="text-brand-gray">Next Payday</div>
          <div className={stale ? "text-amber-600 font-bold" : "text-slate-600 font-bold"}>{income.next_pay_date}</div>
        </div>
      </div>
      {stale && (
        <div className="text-xs text-amber-600 mt-2">This payday looks out of date — update it for an accurate Safe-to-Pay number.</div>
      )}
    </div>
  );
}
