import type { z } from "zod";
import { AppError } from "@/utils/AppError";

// Parses input with a Zod schema, or throws a 400 with the first problem.
export function validate<T extends z.ZodType>(
  schema: T,
  input: unknown,
): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new AppError(400, result.error.issues[0]?.message ?? "Invalid input");
  }
  return result.data;
}
