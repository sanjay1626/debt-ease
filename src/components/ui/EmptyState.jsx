export function EmptyState({ icon = "💳", title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl border border-brand-navy/10 bg-brand-light flex items-center justify-center text-3xl mb-4">
        {icon}
      </div>
      <div className="text-base font-bold text-brand-navy mb-1">{title}</div>
      {description && (
        <div className="text-xs text-brand-gray max-w-xs leading-relaxed mb-5">{description}</div>
      )}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="rounded-xl border border-brand-blue/30 bg-brand-blue/10 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-brand-blue hover:bg-brand-blue/20 transition-all"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
