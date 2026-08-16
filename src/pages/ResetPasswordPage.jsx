import { AuthShell } from "../components/ui/AuthShell";
import { ResetPasswordForm } from "../components/features/auth/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Set New Password" subtitle="Choose a new password for your account.">
      <ResetPasswordForm />
    </AuthShell>
  );
}
