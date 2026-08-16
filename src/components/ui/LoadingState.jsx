export function LoadingState({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-brand-navy/10 border-t-brand-blue animate-spin" />
      <div className="text-xs text-brand-gray font-mono">{label}</div>
    </div>
  );
}
