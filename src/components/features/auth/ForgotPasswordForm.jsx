import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { InputField, inputCls } from "../../ui/InputField";
import { ErrorBanner } from "../../ui/ErrorBanner";

export function ForgotPasswordForm() {
  const { resetPasswordForEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const { error: resetError } = await resetPasswordForEmail(email);
    setSubmitting(false);
    if (resetError) {
      setError(resetError.message);
      return;
    }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="text-center space-y-3">
        <div className="text-3xl">📬</div>
        <p className="text-sm text-brand-gray">
          If an account exists for <span className="text-brand-navy font-bold">{email}</span>, we&apos;ve sent a link to reset your password.
        </p>
        <Link to="/login" className="inline-block text-xs text-brand-blue hover:text-brand-navy">Back to login</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <ErrorBanner message={error} />

      <InputField label="Email" htmlFor="forgot-email">
        <input
          id="forgot-email"
          type="email"
          required
          autoComplete="email"
          className={inputCls}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </InputField>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl py-2.5 text-xs font-black uppercase tracking-widest text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
      >
        {submitting ? "Sending…" : "Send Reset Link"}
      </button>

      <p className="text-xs text-brand-gray text-center">
        <Link to="/login" className="text-brand-blue hover:text-brand-navy">Back to login</Link>
      </p>
    </form>
  );
}
