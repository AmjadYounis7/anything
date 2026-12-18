import { Navigate, useSearchParams } from "react-router";
import { useTitle } from "@/lib/useTitle";
import { useAuthStore } from "@/features/auth/auth.store";
import { AuthFrame } from "@/features/auth/components/AuthFrame";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { SwitchLink } from "@/features/auth/components/SwitchLink";
import { getRedirectPath } from "@/features/auth/redirect";

export function Login() {
  useTitle("Log in");
  const user = useAuthStore((state) => state.user);
  const [params] = useSearchParams();

  if (user) return <Navigate to={getRedirectPath(params)} replace />;

  return (
    <AuthFrame
      title="Welcome back"
      sub="Log in to get back to your rooms and the reviews waiting for you."
      switchTo={
        <SwitchLink to="/register" label="New here? Create an account" />
      }
    >
      <LoginForm />
    </AuthFrame>
  );
}
