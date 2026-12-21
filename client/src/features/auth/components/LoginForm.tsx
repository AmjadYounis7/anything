import { Link, useNavigate, useSearchParams } from "react-router";
import { Button, PasswordField, TextField } from "@/components/ui";
import { useAuthStore } from "../auth.store";
import { loginSchema } from "../auth.schemas";
import { getRedirectPath } from "../redirect";
import { useAuthForm } from "../useAuthForm";
import { FormError } from "./FormError";

export function LoginForm() {
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const { field, handleSubmit, isSubmitting, serverError } = useAuthForm(
    loginSchema,
    { email: "", password: "" },
    async (data) => {
      await login(data);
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
        label="Email"
        type="email"
        autoComplete="email"
        {...field("email")}
      />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        {...field("password")}
      />
      <Link
        to="/forgot-password"
        className="-mt-2 self-start font-semibold underline-offset-4 hover:underline"
      >
        Forgot your password?
      </Link>
      <FormError message={serverError} />
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        {isSubmitting ? "Logging in" : "Log in"}
      </Button>
    </form>
  );
}
