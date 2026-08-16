import { AuthShell } from "../components/ui/AuthShell";
import { SignupForm } from "../components/features/auth/SignupForm";

export default function SignupPage() {
  return (
    <AuthShell title="Create Account" subtitle="Pay down debt without running out of money.">
      <SignupForm />
    </AuthShell>
  );
}
