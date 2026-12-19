import type { Request, Response } from "express";
import { profileSchema } from "@/schemas/profile.schema";
import { authService } from "@/services/auth.service";
import { validate } from "@/utils/validate";

export const usersController = {
  async updateMe(req: Request, res: Response) {
    const input = validate(profileSchema, req.body);
    const user = await authService.updateProfile(res.locals.userId, input);
    res.json({ message: "Profile updated", user });
  },
};
