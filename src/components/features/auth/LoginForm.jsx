import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { InputField, inputCls } from "../../ui/InputField";
import { ErrorBanner } from "../../ui/ErrorBanner";

export function LoginForm() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const { error: signInError } = await signIn(email, password);
    setSubmitting(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    const redirectTo = location.state?.from || "/app/dashboard";
    navigate(redirectTo, { replace: true });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <ErrorBanner message={error} />

      <InputField label="Email" htmlFor="login-email">
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          className={inputCls}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </InputField>

      <InputField label="Password" htmlFor="login-password">
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          className={inputCls}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
      </InputField>

      <div className="flex justify-end -mt-2">
        <Link to="/forgot-password" className="text-xs text-brand-blue hover:text-brand-navy">Forgot password?</Link>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl py-2.5 text-xs font-black uppercase tracking-widest text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
      >
        {submitting ? "Signing in…" : "Sign In"}
      </button>

      <p className="text-xs text-brand-gray text-center">
        Don&apos;t have an account? <Link to="/signup" className="text-brand-blue hover:text-brand-navy">Sign up</Link>
      </p>
    </form>
  );
}
