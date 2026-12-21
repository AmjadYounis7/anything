import { z } from "zod";

const MESSAGES = {
  usernameRequired: "Username is required.",
  usernameLength: "Username must be between 3 and 50 characters.",
  usernameCharacters:
    "Username can only contain letters, numbers, underscores and hyphens.",
  emailRequired: "Email is required.",
  emailInvalid: "Enter a valid email address.",
  passwordRequired: "Password is required.",
  passwordLength: "Password must be between 8 and 128 characters.",
  passwordStrength: "Password must contain at least one letter and one number.",
  passwordsDontMatch: "The two passwords don't match.",
};

const email = z
  .string()
  .trim()
  .min(1, MESSAGES.emailRequired)
  .max(255, MESSAGES.emailInvalid)
  .pipe(z.email(MESSAGES.emailInvalid));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, MESSAGES.passwordRequired),
});

const username = z
  .string()
  .trim()
  .min(1, MESSAGES.usernameRequired)
  .min(3, MESSAGES.usernameLength)
  .max(50, MESSAGES.usernameLength)
  .regex(/^[a-zA-Z0-9_-]+$/, MESSAGES.usernameCharacters);

const password = z
  .string()
  .min(1, MESSAGES.passwordRequired)
  .min(8, MESSAGES.passwordLength)
  .max(128, MESSAGES.passwordLength)
  .regex(/[a-zA-Z]/, MESSAGES.passwordStrength)
  .regex(/[0-9]/, MESSAGES.passwordStrength);

export const registerSchema = z
  .object({ username, email, password, confirmPassword: z.string() })
  .refine((form) => form.password === form.confirmPassword, {
    path: ["confirmPassword"],
    message: MESSAGES.passwordsDontMatch,
  });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine((form) => form.password === form.confirmPassword, {
    path: ["confirmPassword"],
    message: MESSAGES.passwordsDontMatch,
  });

// Leaving "New password" empty keeps the current one.
export const profileSchema = z.object({
  username,
  email,
  currentPassword: z.string().min(1, MESSAGES.passwordRequired),
  newPassword: z
    .string()
    .transform((value) => value || undefined)
    .pipe(password.optional()),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;

export function getFieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const issue of error.issues) {
    const field = String(issue.path[0]);
    errors[field] ??= issue.message;
  }

  return errors;
}
