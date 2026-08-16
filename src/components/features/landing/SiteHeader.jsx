import { Link } from "react-router-dom";
import { LogoMark } from "../../brand/LogoMark";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-navy/8 bg-white/55 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.6)]">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5 shrink-0">
          <LogoMark size={30} />
          <span className="text-base font-black tracking-tight font-display">
            <span className="text-brand-navy">Debt</span>
            <span className="text-brand-blue">Ease</span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-1">
          <a href="#features" className="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest text-brand-gray hover:text-brand-navy transition-colors">
            Features
          </a>
          <a href="#how-it-works" className="px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest text-brand-gray hover:text-brand-navy transition-colors">
            How It Works
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link to="/login" className="text-xs font-bold uppercase tracking-widest text-brand-navy hover:text-brand-blue transition-colors">
            Log In
          </Link>
          <Link
            to="/signup"
            className="rounded-lg px-3.5 py-1.5 text-xs font-black uppercase tracking-widest text-white hover:opacity-90 transition-all shadow-sm"
            style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
