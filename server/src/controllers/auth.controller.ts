import type { Request, Response } from "express";
import { REFRESH_COOKIE_NAME, refreshCookieOptions } from "@/config/cookies";
import { authService } from "@/services/auth.service";
import { validateRegister } from "@/validators/auth.validator";

export const authController = {
  async register(req: Request, res: Response) {
    const input = validateRegister(req.body);
    const user = await authService.register(input);
    res.status(201).json({ message: "Account created.", user });
  },

  async logout(req: Request, res: Response) {
    await authService.logout(req.cookies?.[REFRESH_COOKIE_NAME]);
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
    res.status(204).send();
  },
};
