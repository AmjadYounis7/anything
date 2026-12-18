import { env } from "@/config/env";

export const REFRESH_COOKIE_NAME = "refreshToken";
export const ACCESS_COOKIE_NAME = "accessToken";

export const CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.isProduction,
} as const;
