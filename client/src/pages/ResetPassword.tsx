import { Link, useSearchParams } from "react-router";
import { useTitle } from "@/lib/useTitle";
import { LinkButton } from "@/components/ui";
import { AuthFrame } from "@/features/auth/components/AuthFrame";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";

// Opened from the link in the "reset your password" email.
export function ResetPassword() {
  useTitle("Choose a new password");
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";

  return (
    <AuthFrame
      title="Choose a new password"
      sub={
        token
          ? "After saving, you log in again with the new password on every device."
          : "This link is missing its code. Ask for a new one and open it from the email."
      }
      switchTo={
        // A plain link, so the code from the email is not carried along.
        <Link
          to="/login"
          className="flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
        >
          Back to log in
        </Link>
      }
    >
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <LinkButton to="/forgot-password">Get a new link</LinkButton>
      )}
    </AuthFrame>
  );
}
