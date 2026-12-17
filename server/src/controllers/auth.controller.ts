import type { Request, Response } from "express";
import { REFRESH_COOKIE_NAME, refreshCookieOptions } from "@/config/cookies";
import { loginSchema } from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { AppError } from "@/utils/AppError";
import { validateRegister } from "@/validators/auth.validator";

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

function setRefreshCookie(res: Response, refreshToken: string) {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...refreshCookieOptions,
    maxAge: SEVEN_DAYS,
  });
}

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    const input = validateRegister(req.body);
    const result = await authService.register(input);

    setRefreshCookie(res, result.refreshToken);

    res.status(201).json({
      message: "Account created.",
      user: result.user,
 
    });
  },

  async login(req: Request, res: Response): Promise<void> {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, "Invalid email or password format.");
    }

    const result = await authService.login(validation.data);
    if (!result) {
      throw new AppError(401, "Invalid email or password.");
    }

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      message: "Login successful",
      user: result.user,
      accessToken: result.accessToken,
    });
  },

  async refresh(req: Request, res: Response): Promise<void> {
    const result = await authService.refresh(
      req.cookies?.[REFRESH_COOKIE_NAME],
    );

    if (!result) {
      res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
      throw new AppError(401, "Please log in again.");
    }

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({ accessToken: result.accessToken });
  },

  async me(_req: Request, res: Response): Promise<void> {
    const user = await authService.getUser(res.locals.userId);

    if (!user) {
      throw new AppError(404, "User not found.");
    }

    res.status(200).json({ user });
  },

  async logout(req: Request, res: Response): Promise<void> {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    await authService.logout(refreshToken);

    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);

    res.status(200).json({
      message: "Logout successful",
    });
  },
};
