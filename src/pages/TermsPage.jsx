import { Link } from "react-router-dom";

export default function TermsPage() {
  return (
    <div className="min-h-screen font-sans text-brand-navy px-4 py-12" style={{ colorScheme: "light", background: "#F7FAFC" }}>
      <div className="mx-auto max-w-2xl space-y-4">
        <Link to="/" className="text-xs text-brand-blue hover:text-brand-navy">← Back to DebtEase</Link>
        <h1 className="text-xl font-black uppercase tracking-widest text-brand-navy font-display">Terms of Service</h1>
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          DebtEase is currently an MVP. This placeholder page will be replaced with our full Terms of Service before public launch.
        </div>
        <p className="text-sm text-brand-gray leading-relaxed">
          DebtEase provides estimates based on the balances, rates, and payment information you provide. It does not initiate payments, connect to bank accounts, or guarantee any payoff date, interest savings, or credit outcome. Use it for planning purposes only.
        </p>
      </div>
    </div>
  );
}
