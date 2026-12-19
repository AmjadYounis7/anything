import jwt, { JwtPayload } from "jsonwebtoken";
import crypto from "node:crypto";
import { env } from "@/config/env";

export class TokenPayload {
  constructor(
    public userId: number,
    public role?: string,
  ) {}
}

export function generateAccessToken(userId: number): string {
  return jwt.sign({ userId }, env.jwtAccessSecret, { expiresIn: "15m" });
}

export function generateRefreshToken(userId: number): string {
  // A random id keeps two tokens made in the same second different.
  return jwt.sign({ userId }, env.jwtRefreshSecret, {
    expiresIn: "7d",
    jwtid: crypto.randomUUID(),
  });
}

export function verifyAccessToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.jwtAccessSecret);

  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "number" ||
    (decoded.role !== undefined && typeof decoded.role !== "string")
  ) {
    throw new Error("Invalid access token payload");
  }

  return new TokenPayload(decoded.userId, decoded.role);
}

export function verifyRefreshToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.jwtRefreshSecret);

  if (typeof decoded === "string" || typeof decoded.userId !== "number") {
    throw new Error("Invalid refresh token payload");
  }

  return new TokenPayload(decoded.userId);
}
