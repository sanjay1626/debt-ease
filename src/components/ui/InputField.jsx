export const inputCls =
  "w-full rounded-xl border border-brand-navy/15 bg-white px-3 py-2.5 text-brand-navy text-sm placeholder-slate-400 focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 transition-all disabled:opacity-50 disabled:cursor-not-allowed";

export function InputField({ label, children, error, htmlFor }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-bold uppercase tracking-widest text-brand-gray">{label}</label>
      {children}
      {error && <span role="alert" className="text-xs text-rose-600 font-medium">{error}</span>}
    </div>
  );
}
