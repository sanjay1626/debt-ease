import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { InputField, inputCls } from "../../ui/InputField";
import { ErrorBanner } from "../../ui/ErrorBanner";

export function ResetPasswordForm() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    const { error: updateError } = await updatePassword(password);
    setSubmitting(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setSubmitted(true);
    setTimeout(() => navigate("/app/dashboard", { replace: true }), 1500);
  }

  if (submitted) {
    return (
      <div className="text-center space-y-3">
        <div className="text-3xl">✅</div>
        <p className="text-sm text-brand-gray">Password updated. Taking you to your dashboard…</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <ErrorBanner message={error} />

      <InputField label="New Password" htmlFor="reset-password">
        <input
          id="reset-password"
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

      <InputField label="Confirm New Password" htmlFor="reset-confirm-password">
        <input
          id="reset-confirm-password"
          type="password"
          required
          autoComplete="new-password"
          className={inputCls}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your new password"
        />
      </InputField>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl py-2.5 text-xs font-black uppercase tracking-widest text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ background: "linear-gradient(135deg, #102A43, #2F80ED)" }}
      >
        {submitting ? "Updating…" : "Update Password"}
      </button>
    </form>
  );
}
