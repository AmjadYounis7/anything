import type { Request, Response } from "express";
import {
  REFRESH_COOKIE_NAME,
  CookieOptions,
  ACCESS_COOKIE_NAME,
} from "@/config/cookies";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
} from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { AppError } from "@/utils/AppError";
import { validate } from "@/utils/validate";
import { validateRegister } from "@/validators/auth.validator";

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
const FIFTEEN_MINUTES = 15 * 60 * 1000;

function setRefreshCookie(res: Response, refreshToken: string) {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...CookieOptions,
    maxAge: SEVEN_DAYS,
  });
}

function setAccessCookie(res: Response, accessToken: string) {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...CookieOptions,
    maxAge: FIFTEEN_MINUTES,
  });
}

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    const input = validateRegister(req.body);
    const result = await authService.register(input);

    setRefreshCookie(res, result.refreshToken);
    setAccessCookie(res, result.accessToken);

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
    setAccessCookie(res, result.accessToken);

    res.status(200).json({
      message: "Login successful",
      user: result.user,
    });
  },

  async refresh(req: Request, res: Response): Promise<void> {
    const result = await authService.refresh(
      req.cookies?.[REFRESH_COOKIE_NAME],
    );

    if (!result) {
      res.clearCookie(REFRESH_COOKIE_NAME, CookieOptions);
      throw new AppError(401, "Please log in again.");
    }

    setRefreshCookie(res, result.refreshToken);
    setAccessCookie(res, result.accessToken);

    res.status(200).json({ message: "Token refreshed" });
  },

  async me(_req: Request, res: Response): Promise<void> {
    const user = await authService.getUser(res.locals.userId);

    if (!user) {
      throw new AppError(404, "User not found.");
    }

    res.status(200).json({ user });
  },

  async forgotPassword(req: Request, res: Response): Promise<void> {
    const { email } = validate(forgotPasswordSchema, req.body);
    await authService.requestPasswordReset(email);

    // Same answer whether or not the email has an account.
    res.status(200).json({
      message: "If that email has an account, we sent it a reset link.",
    });
  },

  async resetPassword(req: Request, res: Response): Promise<void> {
    const input = validate(resetPasswordSchema, req.body);
    await authService.resetPassword(input);

    res.clearCookie(REFRESH_COOKIE_NAME, CookieOptions);
    res.clearCookie(ACCESS_COOKIE_NAME, CookieOptions);
    res.status(200).json({ message: "Password changed. You can log in now." });
  },

  async logout(req: Request, res: Response): Promise<void> {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    await authService.logout(refreshToken);

    res.clearCookie(REFRESH_COOKIE_NAME, CookieOptions);
    res.clearCookie(ACCESS_COOKIE_NAME, CookieOptions);

    res.status(200).json({
      message: "Logout successful",
    });
  },
};
