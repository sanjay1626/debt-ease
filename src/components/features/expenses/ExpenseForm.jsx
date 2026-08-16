import { useId, useState } from "react";
import { InputField, inputCls } from "../../ui/InputField";
import { DueDaySelect } from "../../ui/DueDaySelect";

const CATEGORIES = [
  "Housing",
  "Utilities",
  "Food",
  "Gas / Transportation",
  "Insurance",
  "Medical",
  "Childcare",
  "Phone / Internet",
  "Subscription",
  "Other Essential",
  "Other Flexible",
];

const FREQUENCIES = [
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Biweekly" },
  { value: "semimonthly", label: "Semimonthly" },
  { value: "monthly", label: "Monthly" },
  { value: "irregular", label: "Irregular" },
];

const emptyForm = {
  name: "",
  category: "Housing",
  amount: "",
  frequency: "monthly",
  due_day: "",
  is_essential: true,
};

export function ExpenseForm({ initialValues, submitting, submitLabel = "Add Expense", onSubmit, onCancel }) {
  const uid = useId();
  const [form, setForm] = useState(() => ({ ...emptyForm, ...initialValues }));
  const [errors, setErrors] = useState({});

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: null }));
  }

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = "Required";

    const amount = Number(form.amount);
    if (form.amount === "" || isNaN(amount) || amount < 0) errs.amount = "Must be ≥ 0";

    if (form.due_day !== "" && (Number(form.due_day) < 1 || Number(form.due_day) > 31)) {
      errs.due_day = "1-31";
    }

    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      await onSubmit({
        name: form.name.trim(),
        category: form.category,
        amount: Number(form.amount),
        frequency: form.frequency,
        due_day: form.due_day === "" ? null : Number(form.due_day),
        is_essential: form.is_essential,
      });
      // Only the persistent "Add" form (no onCancel) should reset after submit —
      // the inline edit form should keep showing the item until cancelled/closed.
      if (!onCancel) {
        setForm(emptyForm);
      }
    } catch {
      // Save failed — the caller already surfaced the error in a banner.
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <InputField label="Name" error={errors.name} htmlFor={`${uid}-name`}>
        <input
          id={`${uid}-name`}
          className={inputCls}
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
          placeholder="e.g. Rent"
        />
      </InputField>

      <div className="grid grid-cols-2 gap-2">
        <InputField label="Category" htmlFor={`${uid}-category`}>
          <select
            id={`${uid}-category`}
            className={inputCls}
            value={form.category}
            onChange={(e) => setField("category", e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </InputField>
        <InputField label="Amount ($)" error={errors.amount} htmlFor={`${uid}-amount`}>
          <input
            id={`${uid}-amount`}
            className={inputCls}
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={(e) => setField("amount", e.target.value)}
          />
        </InputField>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <InputField label="Frequency" htmlFor={`${uid}-frequency`}>
          <select
            id={`${uid}-frequency`}
            className={inputCls}
            value={form.frequency}
            onChange={(e) => setField("frequency", e.target.value)}
          >
            {FREQUENCIES.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </InputField>
        <InputField label="Due Day (optional)" error={errors.due_day} htmlFor={`${uid}-due-day`}>
          <DueDaySelect
            id={`${uid}-due-day`}
            value={form.due_day}
            onChange={(e) => setField("due_day", e.target.value)}
            unsetLabel="Variable (no fixed date)"
          />
        </InputField>
      </div>
      <p className="text-xs text-brand-gray -mt-1">
        Leave Due Day blank for ongoing/variable spending (e.g. food, gas) — Safe-to-Pay will prorate it by days until your next payday instead of a fixed bill date.
      </p>

      <label className="flex items-center gap-2 text-xs text-brand-navy">
        <input
          type="checkbox"
          checked={form.is_essential}
          onChange={(e) => setField("is_essential", e.target.checked)}
          className="rounded border-brand-navy/20 bg-white"
        />
        This is essential (protected from extra debt payments)
      </label>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 rounded-xl py-2.5 text-xs font-black uppercase tracking-widest text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
        >
          {submitting ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-brand-gray border border-brand-navy/10 hover:text-brand-navy hover:bg-brand-light transition-all disabled:opacity-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
