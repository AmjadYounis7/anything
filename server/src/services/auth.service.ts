import { refreshTokenRepository } from "@/repositories/refreshToken.repository";
import { sha256 } from "@/utils/hash";
import { pool } from "@/config/database";
import argon2 from "argon2";
import {
  generateAccessToken,
  generateRefreshToken,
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
  async login(input: LoginInput) {
    const email = input.email.trim().toLowerCase();

    const result = await pool.query<LoginUser>(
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
      console.log("User not found for email:", email);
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
      },
      accessToken,
      refreshToken,
    };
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
