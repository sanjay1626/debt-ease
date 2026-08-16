export function addMonthsToToday(months) {
  const d = new Date();
  const out = new Date(d);
  out.setMonth(out.getMonth() + Math.max(0, Math.round(months)));
  return out.toLocaleDateString(undefined, { year: "numeric", month: "short" });
}
