import { z } from "zod";
import type { FieldErrors } from "@/lib/http-error";

export const registerSchema = z.object({
  username: z
    .string({ error: "Username is required." })
    .trim()
    .min(1, "Username is required.")
    .min(3, "Username must be between 3 and 50 characters.")
    .max(50, "Username must be between 3 and 50 characters.")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Username can only contain letters, numbers, underscores and hyphens.",
    ),
  email: z
    .string({ error: "Email is required." })
    .trim()
    .toLowerCase()
    .min(1, "Email is required.")
    .max(255, "Enter a valid email address.")
    .pipe(z.email("Enter a valid email address.")),
  password: z
    .string({ error: "Password is required." })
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
});

export type RegisterInput = z.infer<typeof registerSchema>;

// Turns Zod's issues into { field: "first message" } for the API response.
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message;
  }
  return errors;
}

export function validateRegisterInput(body: unknown): {
  data?: RegisterInput;
  errors?: FieldErrors;
} {
  const result = registerSchema.safeParse(body ?? {});
  if (!result.success) return { errors: toFieldErrors(result.error) };
  return { data: result.data };
}
