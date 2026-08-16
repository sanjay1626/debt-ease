import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { fmt } from "../../../utils/format";
import { ExpenseForm } from "./ExpenseForm";
import { DeleteConfirm } from "../../ui/DeleteConfirm";

export function ExpenseListItem({ expense, onUpdate, onDelete, savingId, deletingId }) {
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const isSaving = savingId === expense.id;
  const isDeleting = deletingId === expense.id;

  if (confirmingDelete) {
    return (
      <DeleteConfirm
        label={expense.name}
        deleting={isDeleting}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => onDelete(expense.id)}
      />
    );
  }

  if (editing) {
    return (
      <div className="rounded-xl border border-brand-blue/30 bg-brand-blue/5 p-3">
        <ExpenseForm
          initialValues={{
            name: expense.name,
            category: expense.category ?? "Other Essential",
            amount: String(expense.amount),
            frequency: expense.frequency,
            due_day: expense.due_day == null ? "" : String(expense.due_day),
            is_essential: expense.is_essential,
          }}
          submitting={isSaving}
          submitLabel="Save Changes"
          onCancel={() => setEditing(false)}
          onSubmit={async (values) => {
            await onUpdate(expense.id, values);
            setEditing(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-brand-navy/8 bg-brand-light p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-bold text-brand-navy">{expense.name}</span>
          <span className="text-xs text-brand-gray font-mono">{expense.category}</span>
          {!expense.is_essential && (
            <span className="text-xs text-brand-gray border border-brand-navy/10 rounded px-1.5 py-0.5">Flexible</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setEditing(true)}
            disabled={isDeleting}
            aria-label={`Edit ${expense.name}`}
            className="text-brand-gray hover:text-brand-blue transition-colors p-1 disabled:opacity-50"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setConfirmingDelete(true)}
            disabled={isDeleting}
            aria-label={`Delete ${expense.name}`}
            className="text-brand-gray hover:text-rose-600 transition-colors p-1 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1 text-xs font-mono">
        <div>
          <div className="text-brand-gray">Amount</div>
          <div className="text-amber-600 font-bold">{fmt(expense.amount)}</div>
        </div>
        <div>
          <div className="text-brand-gray">Frequency</div>
          <div className="text-slate-600 font-bold capitalize">{expense.frequency}</div>
        </div>
        <div>
          <div className="text-brand-gray">Due Day</div>
          <div className="text-slate-600 font-bold">{expense.due_day ?? "Variable"}</div>
        </div>
      </div>
    </div>
  );
}
