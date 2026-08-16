import { Link } from "react-router-dom";

function Section({ title, children }) {
  return (
    <div>
      <h2 className="text-sm font-black uppercase tracking-widest text-brand-navy mb-2">{title}</h2>
      <div className="text-sm text-brand-gray leading-relaxed space-y-2">{children}</div>
    </div>
  );
}

export default function TermsPage() {
  return (
    <div className="min-h-screen font-sans text-brand-navy px-4 py-12" style={{ colorScheme: "light", background: "#F7FAFC" }}>
      <div className="mx-auto max-w-2xl space-y-6">
        <Link to="/" className="text-xs text-brand-blue hover:text-brand-navy">← Back to DebtEase</Link>
        <div>
          <h1 className="text-xl font-black uppercase tracking-widest text-brand-navy font-display mb-1">Terms of Service</h1>
          <p className="text-xs text-brand-gray">Last updated August 2026 · Effective for the DebtEase beta</p>
        </div>

        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          DebtEase is currently in beta, provided by DevMonk LLC. By creating an account you agree to the terms below.
        </div>

        <Section title="What DebtEase is">
          <p>
            DebtEase is a debt payoff planning tool. It calculates estimates — a Safe-to-Pay figure, payoff dates, interest projections, and strategy comparisons — based on the balances, rates, income, and expenses you enter yourself.
          </p>
          <p>
            DebtEase is not a bank, lender, broker, or financial institution. It does not initiate, process, or guarantee any payment, does not connect to your bank accounts, and does not provide financial, legal, or tax advice. Every number it shows is an estimate for planning purposes, not a guarantee of any outcome, interest savings, payoff date, or credit score impact.
          </p>
        </Section>

        <Section title="Your account">
          <p>
            You're responsible for the accuracy of the information you enter and for keeping your login credentials secure. You must be at least 18 to use DebtEase.
          </p>
        </Section>

        <Section title="Beta status — provided as-is">
          <p>
            DebtEase is in active beta. Features may change, break, or be removed without notice, and we don't guarantee uninterrupted availability or that the service will be error-free. The service is provided "as is" and "as available," without warranties of any kind, express or implied.
          </p>
        </Section>

        <Section title="Limitation of liability">
          <p>
            To the fullest extent permitted by law, DevMonk LLC is not liable for any financial decision made based on DebtEase's calculations, or for any indirect, incidental, or consequential damages arising from your use of the service. Use DebtEase as one input into your own financial decisions, not as their sole basis.
          </p>
        </Section>

        <Section title="Acceptable use">
          <p>Don't use DebtEase to store data that isn't yours, attempt to access another user's data, or interfere with the service's normal operation.</p>
        </Section>

        <Section title="Termination">
          <p>You may stop using DebtEase and request deletion of your account at any time. We may suspend or terminate accounts that violate these terms.</p>
        </Section>

        <Section title="Governing law">
          <p>These terms are governed by the laws of the jurisdiction in which DevMonk LLC is organized, without regard to conflict-of-law principles.</p>
        </Section>

        <Section title="Changes to these terms">
          <p>We'll update the date above when these terms change. Continued use of DebtEase after a change means you accept the updated terms.</p>
        </Section>

        <Section title="Contact">
          <p>
            Questions about these terms can be sent to{" "}
            <a href="mailto:support@debtease.app" className="text-brand-blue hover:text-brand-navy underline">support@debtease.app</a>.
          </p>
        </Section>
      </div>
    </div>
  );
}
