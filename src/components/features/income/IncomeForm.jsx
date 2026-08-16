import { useId, useState } from "react";
import { InputField, inputCls } from "../../ui/InputField";

const FREQUENCIES = [
  { value: "weekly", label: "Weekly" },
  { value: "biweekly", label: "Biweekly" },
  { value: "semimonthly", label: "Semimonthly" },
  { value: "monthly", label: "Monthly" },
  { value: "irregular", label: "Irregular" },
];

const emptyForm = {
  name: "",
  take_home_amount: "",
  frequency: "biweekly",
  next_pay_date: "",
};

export function IncomeForm({ initialValues, submitting, submitLabel = "Add Income", onSubmit, onCancel }) {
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

    const amount = Number(form.take_home_amount);
    if (form.take_home_amount === "" || isNaN(amount) || amount < 0) errs.take_home_amount = "Must be ≥ 0";

    if (!form.next_pay_date) errs.next_pay_date = "Required";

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
        take_home_amount: Number(form.take_home_amount),
        frequency: form.frequency,
        next_pay_date: form.next_pay_date,
      });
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
          placeholder="e.g. Main Job"
        />
      </InputField>

      <div className="grid grid-cols-2 gap-2">
        <InputField label="Take-Home ($)" error={errors.take_home_amount} htmlFor={`${uid}-amount`}>
          <input
            id={`${uid}-amount`}
            className={inputCls}
            type="number"
            min="0"
            step="0.01"
            value={form.take_home_amount}
            onChange={(e) => setField("take_home_amount", e.target.value)}
          />
        </InputField>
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
      </div>

      <InputField label="Next Payday" error={errors.next_pay_date} htmlFor={`${uid}-next-pay-date`}>
        <input
          id={`${uid}-next-pay-date`}
          className={inputCls}
          type="date"
          value={form.next_pay_date}
          onChange={(e) => setField("next_pay_date", e.target.value)}
        />
      </InputField>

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
