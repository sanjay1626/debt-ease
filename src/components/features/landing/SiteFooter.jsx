import { Link } from "react-router-dom";
import { LogoMark } from "../../brand/LogoMark";

export function SiteFooter() {
  return (
    <footer className="border-t border-brand-navy/8 mt-8">
      <div className="mx-auto max-w-6xl px-4 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <LogoMark size={26} />
          <div>
            <div className="text-sm font-black text-brand-navy leading-none">DebtEase</div>
            <div className="text-[11px] text-brand-gray mt-0.5">Manage Debt. Build Freedom.</div>
          </div>
        </div>

        <div className="flex items-center gap-5 text-xs text-brand-gray">
          <Link to="/privacy" className="hover:text-brand-navy transition-colors">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-brand-navy transition-colors">Terms of Service</Link>
        </div>

        <div className="text-xs text-brand-gray/70">DevMonk LLC © 2026</div>
      </div>
    </footer>
  );
}
