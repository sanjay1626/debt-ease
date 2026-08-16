export function DeleteConfirm({ label, onConfirm, onCancel, deleting }) {
  return (
    <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 flex items-center justify-between gap-3">
      <span className="text-xs text-rose-700">Delete {label}? This can&apos;t be undone.</span>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onCancel}
          disabled={deleting}
          className="text-xs font-bold uppercase tracking-widest text-brand-gray hover:text-brand-navy px-2 py-1.5 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={deleting}
          className="text-xs font-black uppercase tracking-widest text-white bg-rose-600 hover:bg-rose-700 rounded-lg px-3 py-1.5 transition-colors disabled:opacity-50"
        >
          {deleting ? "Deleting…" : "Delete"}
        </button>
      </div>
    </div>
  );
}
