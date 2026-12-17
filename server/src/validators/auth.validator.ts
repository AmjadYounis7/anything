import { registerSchema, type RegisterInput } from "@/schemas/register.schema";
import { AppError } from "@/utils/AppError";

export const validateRegister = (body: unknown): RegisterInput => {
  const result = registerSchema.safeParse(body);

  if (!result.success) {
    const firstProblem = result.error.issues[0].message;
    throw new AppError(400, firstProblem);
  }

  return result.data;
};
