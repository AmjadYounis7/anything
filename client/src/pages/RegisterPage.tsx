import { useState, type ChangeEvent, type FormEvent } from "react";
import { FormField } from "@/components/FormField";
import {
  registerAccount,
  validateRegisterForm,
  type RegisteredUser,
  type RegisterErrors,
  type RegisterForm,
} from "@/features/auth/register";
import { ApiError } from "@/lib/api";
import { APP_NAME } from "@/lib/constants";

const EMPTY_FORM: RegisterForm = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdUser, setCreatedUser] = useState<RegisteredUser | null>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const field = event.target.name as keyof RegisterForm;
    setForm((current) => ({ ...current, [field]: event.target.value }));
    // Clear the error for a field as soon as the user edits it
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const clientErrors = validateRegisterForm(form);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { user } = await registerAccount(form);
      setCreatedUser(user);
      setForm(EMPTY_FORM);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.errors);
        if (Object.keys(error.errors).length === 0) setFormError(error.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-12 text-white">
      <div className="w-full max-w-md">
        <h1 className="mb-1 text-center text-3xl font-bold">{APP_NAME}</h1>
        <p className="mb-8 text-center text-slate-400">
          Create an account to start coding together.
        </p>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
          {createdUser ? (
            <div role="status" className="space-y-4 text-center">
              <h2 className="text-xl font-semibold">Account created</h2>
              <p className="text-slate-300">
                Welcome,{" "}
                <span className="font-medium">{createdUser.username}</span>. You
                can log in with {createdUser.email} once login is available.
              </p>
              <button
                type="button"
                onClick={() => setCreatedUser(null)}
                className="text-sm text-indigo-400 hover:text-indigo-300"
              >
                Register another account
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <h2 className="text-xl font-semibold">Sign up</h2>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300"
                >
                  {formError}
                </p>
              )}

              <FormField
                id="username"
                label="Username"
                autoComplete="username"
                value={form.username}
                onChange={handleChange}
                error={errors.username}
                hint="3 to 50 characters: letters, numbers, _ or -"
              />
              <FormField
                id="email"
                label="Email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
              />
              <FormField
                id="password"
                label="Password"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                error={errors.password}
                hint="At least 8 characters, with a letter and a number"
              />
              <FormField
                id="confirmPassword"
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={handleChange}
                error={errors.confirmPassword}
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Creating account..." : "Create account"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
