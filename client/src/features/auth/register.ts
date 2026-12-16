import { z } from "zod";
import { apiPost } from "@/lib/api";

export const registerFormSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(1, "Username is required.")
      .min(3, "Username must be between 3 and 50 characters.")
      .max(50, "Username must be between 3 and 50 characters.")
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        "Username can only contain letters, numbers, underscores and hyphens.",
      ),
    email: z
      .string()
      .trim()
      .min(1, "Email is required.")
      .max(255, "Enter a valid email address.")
      .pipe(z.email("Enter a valid email address.")),
    password: z
      .string()
      .min(1, "Password is required.")
      .min(8, "Password must be between 8 and 128 characters.")
      .max(128, "Password must be between 8 and 128 characters.")
      .regex(
        /[a-zA-Z]/,
        "Password must contain at least one letter and one number.",
      )
      .regex(
        /[0-9]/,
        "Password must contain at least one letter and one number.",
      ),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((form) => form.confirmPassword === form.password, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type RegisterForm = z.input<typeof registerFormSchema>;

export type RegisterErrors = Partial<Record<keyof RegisterForm, string>>;

export interface RegisteredUser {
  id: number;
  username: string;
  email: string;
  createdAt: string;
}

// Same rules as server/src/modules/auth/auth.validation.ts.
// The server is the source of truth; this just gives instant feedback.
export function validateRegisterForm(form: RegisterForm): RegisterErrors {
  const result = registerFormSchema.safeParse(form);
  if (result.success) return {};

  const errors: RegisterErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof RegisterForm;
    errors[field] ??= issue.message;
  }
  return errors;
}

export function registerAccount(form: RegisterForm) {
  return apiPost<{ message: string; user: RegisteredUser }>(
    "/api/auth/register",
    {
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
    },
  );
}
