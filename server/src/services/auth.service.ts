import { pool } from "@/config/database";
import argon2 from "argon2";
import type { User } from "@/models/user.model";
import { refreshTokenRepository } from "@/repositories/refreshToken.repository";
import { userRepository } from "@/repositories/user.repository";
import type { RegisterInput } from "@/schemas/register.schema";
import { AppError } from "@/utils/AppError";
import { sha256 } from "@/utils/hash";
import { hashPassword } from "@/utils/password";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "@/utils/tokens";
export class LoginInput {
  constructor(
    public email: string,
    public password: string,
  ) {}
}

export class LoginUser {
  constructor(
    public id: number,
    public username: string,
    public email: string,
    public password_hash: string,
  ) {}
}

export const authService = {
  async register(input: RegisterInput) {
    if (await userRepository.emailExists(input.email)) {
      throw new AppError(409, "Email already in use");
    }

    if (await userRepository.usernameExists(input.username)) {
      throw new AppError(409, "Username already taken");
    }

    const passwordHash = await hashPassword(input.password);
    const user = await userRepository.create(
      input.username,
      input.email,
      passwordHash,
    );

    const accessToken = generateAccessToken(user.id);
    const refreshToken = await this.createRefreshToken(user.id);

    return { user, accessToken, refreshToken };
  },

  async login(input: LoginInput) {
    const email = input.email.trim().toLowerCase();

    const result = await pool.query(
      `
      SELECT id, username, email, password_hash
      FROM users
      WHERE email = $1
      LIMIT 1
      `,
      [email],
    );

    const user = result.rows[0];

    if (!user) {
      return null;
    }

    const passwordIsValid = await argon2.verify(
      user.password_hash,
      input.password,
    );

    if (!passwordIsValid) {
      return null;
    }

    const accessToken = generateAccessToken(user.id);
    const refreshToken = await this.createRefreshToken(user.id);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  },

  async refresh(refreshToken: string | undefined) {
    if (!refreshToken) return null;

    let userId: number;
    try {
      userId = verifyRefreshToken(refreshToken).userId;
    } catch {
      return null;
    }

    const deleted = await refreshTokenRepository.deleteByTokenHash(
      sha256(refreshToken),
    );
    if (deleted === 0) return null;

    const accessToken = generateAccessToken(userId);
    const newRefreshToken = await this.createRefreshToken(userId);

    return { accessToken, refreshToken: newRefreshToken };
  },

  async getUser(userId: number): Promise<User | null> {
    return userRepository.findById(userId);
  },

  async createRefreshToken(userId: number): Promise<string> {
    const refreshToken = generateRefreshToken(userId);
    const tokenHash = sha256(refreshToken);

    await pool.query(
      `
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
      VALUES ($1, $2, NOW() + INTERVAL '7 days')
      `,
      [userId, tokenHash],
    );

    return refreshToken;
  },

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;

    await refreshTokenRepository.deleteByTokenHash(sha256(refreshToken));
  },
};
