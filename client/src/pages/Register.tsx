import { Navigate, useSearchParams } from "react-router";
import { useTitle } from "@/lib/useTitle";
import { useAuthStore } from "@/features/auth/auth.store";
import { AuthFrame } from "@/features/auth/components/AuthFrame";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { SwitchLink } from "@/features/auth/components/SwitchLink";
import { getRedirectPath } from "@/features/auth/redirect";

export function Register() {
  useTitle("Create an account");
  const user = useAuthStore((state) => state.user);
  const [params] = useSearchParams();

  if (user) return <Navigate to={getRedirectPath(params)} replace />;

  return (
    <AuthFrame
      title="Create an account"
      sub="Then create a room, or accept an invitation a teammate sent you."
      switchTo={<SwitchLink to="/login" label="Have an account? Log in" />}
    >
      <RegisterForm />
    </AuthFrame>
  );
}
