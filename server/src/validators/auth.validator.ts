import { registerSchema, type RegisterInput } from "@/schemas/register.schema";
import { validate } from "@/utils/validate";

export const validateRegister = (body: unknown): RegisterInput =>
  validate(registerSchema, body);
