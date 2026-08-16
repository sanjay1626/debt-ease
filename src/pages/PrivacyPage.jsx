import { Link } from "react-router-dom";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen font-sans text-brand-navy px-4 py-12" style={{ colorScheme: "light", background: "#F7FAFC" }}>
      <div className="mx-auto max-w-2xl space-y-4">
        <Link to="/" className="text-xs text-brand-blue hover:text-brand-navy">← Back to DebtEase</Link>
        <h1 className="text-xl font-black uppercase tracking-widest text-brand-navy font-display">Privacy Policy</h1>
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          DebtEase is currently an MVP. This placeholder page will be replaced with our full Privacy Policy before public launch. No real user data handling commitments are made by this page.
        </div>
        <p className="text-sm text-brand-gray leading-relaxed">
          Financial information you enter (debts, income, expenses) is stored in your account and protected by database-level access rules so only you can read or modify it. We do not sell your data. Contact us with any questions before relying on DebtEase for financial decisions.
        </p>
      </div>
    </div>
  );
}
