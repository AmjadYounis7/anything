import type { Request, Response, NextFunction } from "express";
import { loginSchema } from "@/schemas/auth.schema";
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
import { AppError } from "@/utils/AppError";
import { REFRESH_COOKIE_NAME, refreshCookieOptions } from "@/config/cookies";

export const authController = {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    const validation = loginSchema.safeParse(req.body);

    console.log("hit login");
    if (!validation.success) {
      throw new AppError(400, "Invalid email or password format.");
    }

    const result = await authService.login(validation.data);
    if (!result) {
      throw new AppError(401, "Invalid email or password.");
    }
    res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, {
      ...refreshCookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "Login successful",
      user: result.user,
    });
  },
  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    await authService.logout(refreshToken);

    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);

    res.status(200).json({
      message: "Logout successful",
    });
  },
};
