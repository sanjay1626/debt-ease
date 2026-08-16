import { Link } from "react-router-dom";

function Section({ title, children }) {
  return (
    <div>
      <h2 className="text-sm font-black uppercase tracking-widest text-brand-navy mb-2">{title}</h2>
      <div className="text-sm text-brand-gray leading-relaxed space-y-2">{children}</div>
    </div>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen font-sans text-brand-navy px-4 py-12" style={{ colorScheme: "light", background: "#F7FAFC" }}>
      <div className="mx-auto max-w-2xl space-y-6">
        <Link to="/" className="text-xs text-brand-blue hover:text-brand-navy">← Back to DebtEase</Link>
        <div>
          <h1 className="text-xl font-black uppercase tracking-widest text-brand-navy font-display mb-1">Privacy Policy</h1>
          <p className="text-xs text-brand-gray">Last updated August 2026 · Effective for the DebtEase beta</p>
        </div>

        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          DebtEase is currently in beta. This policy describes how we actually handle your data today — it will be reviewed and expanded as the product grows beyond beta.
        </div>

        <Section title="What we collect">
          <p>To run DebtEase, we store the information you enter directly:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Account info: your email address and authentication credentials (handled by Supabase Auth — we never see or store your raw password).</li>
            <li>Debts: name, type, balance, APR, minimum payment, due day, and credit limit.</li>
            <li>Income sources: name, take-home amount, pay frequency, and next payday.</li>
            <li>Expenses: name, category, amount, frequency, due day, and whether it's essential.</li>
            <li>Payment records you log: amount, date, type, and any notes.</li>
            <li>A cash cushion and safety-floor figure you set yourself.</li>
          </ul>
          <p>We do not connect to your bank, and we do not collect this data from any third party — everything comes from what you type in.</p>
        </Section>

        <Section title="How it's stored and protected">
          <p>
            Your data lives in a Supabase-hosted Postgres database with Row Level Security enabled on every table — meaning the database itself enforces that a query can only ever return your own rows, not just the application code. Session tokens are managed by Supabase Auth and kept in your browser's local storage.
          </p>
        </Section>

        <Section title="What we don't do">
          <ul className="list-disc pl-5 space-y-1">
            <li>We do not sell your data.</li>
            <li>We do not share your financial data with third parties for marketing or advertising.</li>
            <li>We do not connect to your bank accounts (no Plaid or similar integration exists in the product today).</li>
          </ul>
        </Section>

        <Section title="Your data, your control">
          <p>
            You can edit or delete any debt, income source, or expense yourself at any time from within the app. To delete your account and all associated data entirely, contact us using the details below — as a beta product, account deletion is currently handled manually rather than through a self-service button.
          </p>
        </Section>

        <Section title="Children">
          <p>DebtEase is not directed at, and should not be used by, anyone under 18.</p>
        </Section>

        <Section title="Changes to this policy">
          <p>If this policy changes in a way that materially affects how your data is handled, we'll update the date above and, where practical, let you know directly.</p>
        </Section>

        <Section title="Contact">
          <p>
            Questions about this policy or your data — including deletion requests — can be sent to{" "}
            <a href="mailto:support@debtease.app" className="text-brand-blue hover:text-brand-navy underline">support@debtease.app</a>.
          </p>
        </Section>
      </div>
    </div>
  );
}
