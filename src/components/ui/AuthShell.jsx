import { Link } from "react-router-dom";
import { LogoMark } from "../brand/LogoMark";

export function AuthShell({ title, subtitle, children }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 font-sans text-brand-navy"
      style={{
        colorScheme: "light",
        background: "radial-gradient(ellipse 70% 50% at 20% 0%, rgba(217,243,238,0.7), transparent), radial-gradient(ellipse 60% 40% at 100% 100%, rgba(47,128,237,0.08), transparent), #F7FAFC",
      }}
    >
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-3 justify-center mb-8">
          <LogoMark size={34} />
          <span className="text-base font-black tracking-tight font-display">
            <span className="text-brand-navy">Debt</span>
            <span className="text-brand-blue">Ease</span>
          </span>
        </Link>
        <div className="rounded-2xl border border-brand-navy/10 bg-white shadow-xl shadow-brand-navy/5 p-6">
          <h1 className="text-lg font-black uppercase tracking-widest text-brand-navy mb-1 font-display">{title}</h1>
          {subtitle && <p className="text-xs text-brand-gray mb-6">{subtitle}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}
