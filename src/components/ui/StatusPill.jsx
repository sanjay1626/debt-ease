export function StatusPill({ ok, children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase ${
      ok ? "bg-brand-teal/15 text-brand-teal border border-brand-teal/30"
         : "bg-amber-100 text-amber-700 border border-amber-300"
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-brand-teal" : "bg-amber-500"} animate-pulse`} />
      {children}
    </span>
  );
}
