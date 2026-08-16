export function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-black uppercase tracking-widest text-brand-navy">{title}</h2>
      {subtitle && <p className="text-xs text-brand-gray mt-1 tracking-wide">{subtitle}</p>}
    </div>
  );
}
