import { useNavigate } from "react-router";
import { Button, PasswordField, useToast } from "@/components/ui";
import { authApi } from "../auth.api";
import { resetPasswordSchema } from "../auth.schemas";
import { useAuthStore } from "../auth.store";
import { useAuthForm } from "../useAuthForm";
import { FormError } from "./FormError";

export function ResetPasswordForm({ token }: { token: string }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const logout = useAuthStore((state) => state.logout);

  const { field, handleSubmit, isSubmitting, serverError } = useAuthForm(
    resetPasswordSchema,
    { password: "", confirmPassword: "" },
    async ({ password }) => {
      await authApi.resetPassword(token, password);
      // The server logged every device out; forget the user here too.
      await logout();
      showToast("Password changed. Log in with your new password.");
      navigate("/login", { replace: true });
    },
  );

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex max-w-[480px] flex-col gap-5"
    >
      <PasswordField
        label="New password"
        autoComplete="new-password"
        hint="8 or more characters, with at least one letter and one number."
        {...field("password")}
      />
      <PasswordField
        label="Type the password again"
        autoComplete="new-password"
        {...field("confirmPassword")}
      />
      <FormError message={serverError} />
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        {isSubmitting ? "Saving your password" : "Save new password"}
      </Button>
    </form>
  );
}
