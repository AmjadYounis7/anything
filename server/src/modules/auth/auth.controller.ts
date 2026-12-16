import type { Request, Response } from "express";
import { HttpError } from "@/lib/http-error";
import { registerUser } from "@/modules/auth/auth.service";
import { validateRegisterInput } from "@/modules/auth/auth.validation";

// POST /api/auth/register
export async function register(req: Request, res: Response): Promise<void> {
  const { data, errors } = validateRegisterInput(req.body);
  if (!data) {
    throw new HttpError(400, "Please fix the highlighted fields.", errors);
  }

  const user = await registerUser(data);
  res.status(201).json({ message: "Account created.", user });
}
