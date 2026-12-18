import { useNavigate, useSearchParams } from "react-router";
import { Button, PasswordField, TextField } from "@/components/ui";
import { useAuthStore } from "../auth.store";
import { registerSchema } from "../auth.schemas";
import { getRedirectPath } from "../redirect";
import { useAuthForm } from "../useAuthForm";
import { FormError } from "./FormError";

const EMPTY_FORM = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export function RegisterForm() {
  const register = useAuthStore((state) => state.register);
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const { field, handleSubmit, isSubmitting, serverError } = useAuthForm(
    registerSchema,
    EMPTY_FORM,
    async (data) => {
      await register(data);
      navigate(getRedirectPath(params), { replace: true });
    },
  );

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex max-w-[480px] flex-col gap-5"
    >
      <TextField
        label="Username"
        autoComplete="username"
        hint="Teammates see this next to your cursor and comments."
        {...field("username")}
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        {...field("email")}
      />
      <PasswordField
        label="Password"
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
        {isSubmitting ? "Creating your account" : "Create account"}
      </Button>
    </form>
  );
}
