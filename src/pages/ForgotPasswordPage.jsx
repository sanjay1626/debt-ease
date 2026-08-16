import { AuthShell } from "../components/ui/AuthShell";
import { ForgotPasswordForm } from "../components/features/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Reset Password" subtitle="We'll email you a link to reset your password.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
