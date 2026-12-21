import { useTitle } from "@/lib/useTitle";
import { AuthFrame } from "@/features/auth/components/AuthFrame";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";
import { SwitchLink } from "@/features/auth/components/SwitchLink";

export function ForgotPassword() {
  useTitle("Forgot password");

  return (
    <AuthFrame
      title="Forgot your password?"
      sub="Type the email of your account and we’ll send you a link to choose a new password."
      switchTo={<SwitchLink to="/login" label="Back to log in" />}
    >
      <ForgotPasswordForm />
    </AuthFrame>
  );
}
