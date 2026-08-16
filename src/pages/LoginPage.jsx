import { AuthShell } from "../components/ui/AuthShell";
import { LoginForm } from "../components/features/auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthShell title="Log In" subtitle="Welcome back to DebtEase.">
      <LoginForm />
    </AuthShell>
  );
}
