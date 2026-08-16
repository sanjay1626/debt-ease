export const fmt = (n) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(
    Number.isFinite(n) ? n : 0
  );

export function formatDate(dateStr) {
  if (!dateStr) return "—";
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function previewRows(rows) {
  if (!rows || rows.length === 0) return [];
  if (rows.length <= 6) return rows;
  return [...rows.slice(0, 3), { __mid: true }, ...rows.slice(-3)];
}
