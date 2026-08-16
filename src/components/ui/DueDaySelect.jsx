import { inputCls } from "./InputField";

/**
 * `due_day` is a recurring day-of-month (1-31), not a calendar date — there's
 * no month/year attached, so a date picker would misleadingly imply one.
 */
export function DueDaySelect({ id, value, onChange, allowUnset = true, unsetLabel = "No due date" }) {
  return (
    <select id={id} className={inputCls} value={value} onChange={onChange}>
      {allowUnset && <option value="">{unsetLabel}</option>}
      {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
        <option key={day} value={day}>{day}</option>
      ))}
    </select>
  );
}
