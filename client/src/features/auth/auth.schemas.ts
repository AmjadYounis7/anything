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

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(1, MESSAGES.usernameRequired)
      .min(3, MESSAGES.usernameLength)
      .max(50, MESSAGES.usernameLength)
      .regex(/^[a-zA-Z0-9_-]+$/, MESSAGES.usernameCharacters),
    email,
    password: z
      .string()
      .min(1, MESSAGES.passwordRequired)
      .min(8, MESSAGES.passwordLength)
      .max(128, MESSAGES.passwordLength)
      .regex(/[a-zA-Z]/, MESSAGES.passwordStrength)
      .regex(/[0-9]/, MESSAGES.passwordStrength),
    confirmPassword: z.string(),
  })
  .refine((form) => form.password === form.confirmPassword, {
    path: ["confirmPassword"],
    message: MESSAGES.passwordsDontMatch,
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

export function getFieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const issue of error.issues) {
    const field = String(issue.path[0]);
    errors[field] ??= issue.message;
  }

  return errors;
}
