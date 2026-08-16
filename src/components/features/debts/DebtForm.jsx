import { useId, useState } from "react";
import { InputField, inputCls } from "../../ui/InputField";
import { DueDaySelect } from "../../ui/DueDaySelect";

const DEBT_TYPES = [
  { value: "credit_card", label: "Credit Card" },
  { value: "personal_loan", label: "Personal Loan" },
  { value: "auto_loan", label: "Auto Loan" },
  { value: "student_loan", label: "Student Loan" },
  { value: "medical", label: "Medical" },
  { value: "other", label: "Other" },
];

const emptyForm = {
  name: "",
  debt_type: "credit_card",
  balance: "",
  apr: "",
  minimum_payment: "",
  due_day: "",
  credit_limit: "",
};

export function DebtForm({ initialValues, submitting, submitLabel = "Add Debt", onSubmit, onCancel }) {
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

    const balance = Number(form.balance);
    if (form.balance === "" || isNaN(balance) || balance < 0) errs.balance = "Must be ≥ 0";

    const apr = Number(form.apr);
    if (form.apr === "" || isNaN(apr) || apr < 0) errs.apr = "Must be ≥ 0";

    const minPayment = Number(form.minimum_payment);
    if (form.minimum_payment === "" || isNaN(minPayment) || minPayment < 0) errs.minimum_payment = "Must be ≥ 0";

    if (form.due_day !== "" && (Number(form.due_day) < 1 || Number(form.due_day) > 31)) {
      errs.due_day = "1-31";
    }
    if (form.credit_limit !== "" && Number(form.credit_limit) < 0) {
      errs.credit_limit = "Must be ≥ 0";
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
        debt_type: form.debt_type,
        balance: Number(form.balance),
        apr: Number(form.apr),
        minimum_payment: Number(form.minimum_payment),
        due_day: form.due_day === "" ? null : Number(form.due_day),
        credit_limit: form.credit_limit === "" ? null : Number(form.credit_limit),
      });
      if (!onCancel) {
        setForm(emptyForm);
      }
    } catch {
      // Save failed — the caller already surfaced the error in a banner.
      // Keep the form open with the user's input intact instead of
      // discarding it or closing as if the save succeeded.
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
          placeholder="e.g. Chase Sapphire"
        />
      </InputField>

      <InputField label="Type" htmlFor={`${uid}-type`}>
        <select
          id={`${uid}-type`}
          className={inputCls}
          value={form.debt_type}
          onChange={(e) => setField("debt_type", e.target.value)}
        >
          {DEBT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </InputField>

      <div className="grid grid-cols-3 gap-2">
        <InputField label="Balance ($)" error={errors.balance} htmlFor={`${uid}-balance`}>
          <input
            id={`${uid}-balance`}
            className={inputCls}
            type="number"
            min="0"
            step="0.01"
            value={form.balance}
            onChange={(e) => setField("balance", e.target.value)}
          />
        </InputField>
        <InputField label="APR (%)" error={errors.apr} htmlFor={`${uid}-apr`}>
          <input
            id={`${uid}-apr`}
            className={inputCls}
            type="number"
            min="0"
            step="0.01"
            value={form.apr}
            onChange={(e) => setField("apr", e.target.value)}
          />
        </InputField>
        <InputField label="Min/mo ($)" error={errors.minimum_payment} htmlFor={`${uid}-min`}>
          <input
            id={`${uid}-min`}
            className={inputCls}
            type="number"
            min="0"
            step="0.01"
            value={form.minimum_payment}
            onChange={(e) => setField("minimum_payment", e.target.value)}
          />
        </InputField>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <InputField label="Due Day (optional)" error={errors.due_day} htmlFor={`${uid}-due-day`}>
          <DueDaySelect
            id={`${uid}-due-day`}
            value={form.due_day}
            onChange={(e) => setField("due_day", e.target.value)}
          />
        </InputField>
        <InputField label="Credit Limit (optional)" error={errors.credit_limit} htmlFor={`${uid}-credit-limit`}>
          <input
            id={`${uid}-credit-limit`}
            className={inputCls}
            type="number"
            min="0"
            step="0.01"
            value={form.credit_limit}
            onChange={(e) => setField("credit_limit", e.target.value)}
          />
        </InputField>
      </div>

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
