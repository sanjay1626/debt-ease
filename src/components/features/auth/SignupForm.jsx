import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { InputField, inputCls } from "../../ui/InputField";
import { ErrorBanner } from "../../ui/ErrorBanner";

export function SignupForm() {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!fullName.trim()) {
      setError("Enter your name.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const { error: signUpError } = await signUp(email, password, fullName.trim());
    setSubmitting(false);
    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="text-center space-y-3">
        <div className="text-3xl">📬</div>
        <p className="text-sm text-brand-gray">
          Check <span className="text-brand-navy font-bold">{email}</span> for a verification link to finish creating your account.
        </p>
        <Link to="/login" className="inline-block text-xs text-brand-blue hover:text-brand-navy">Back to login</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <ErrorBanner message={error} />

      <InputField label="Full Name" htmlFor="signup-name">
        <input
          id="signup-name"
          type="text"
          required
          autoComplete="name"
          className={inputCls}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Jane Doe"
        />
      </InputField>

      <InputField label="Email" htmlFor="signup-email">
        <input
          id="signup-email"
          type="email"
          required
          autoComplete="email"
          className={inputCls}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </InputField>

      <InputField label="Password" htmlFor="signup-password">
        <input
          id="signup-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={inputCls}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
        />
      </InputField>

      <InputField label="Confirm Password" htmlFor="signup-confirm-password">
        <input
          id="signup-confirm-password"
          type="password"
          required
          autoComplete="new-password"
          className={inputCls}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
        />
      </InputField>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl py-2.5 text-xs font-black uppercase tracking-widest text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
      >
        {submitting ? "Creating account…" : "Create Account"}
      </button>

      <p className="text-xs text-brand-gray text-center">
        Already have an account? <Link to="/login" className="text-brand-blue hover:text-brand-navy">Log in</Link>
      </p>
    </form>
  );
}
