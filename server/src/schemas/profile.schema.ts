import { z } from "zod";
import { registerSchema } from "@/schemas/register.schema";

// Every change needs the current password. A new password is optional.
export const profileSchema = z.object({
  username: registerSchema.shape.username,
  email: registerSchema.shape.email,
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: registerSchema.shape.password.optional(),
});

export type ProfileInput = z.infer<typeof profileSchema>;
