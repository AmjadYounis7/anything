import type { Request, Response } from "express";
import { REFRESH_COOKIE_NAME, refreshCookieOptions } from "@/config/cookies";
import { authService } from "@/services/auth.service";

export const authController = {
  async logout(req: Request, res: Response) {
    await authService.logout(req.cookies?.[REFRESH_COOKIE_NAME]);
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
    res.status(204).send();
  },
};
