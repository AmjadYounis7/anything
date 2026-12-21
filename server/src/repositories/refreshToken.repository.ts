
import { pool, type Db } from "@/config/database";

export const refreshTokenRepository = {
  async create(userId: number, tokenHash: string): Promise<void> {
    await pool.query(
      `
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
      VALUES ($1, $2, NOW() + INTERVAL '7 days')
      `,
      [userId, tokenHash],
    );
  },

  async deleteByTokenHash(tokenHash: string): Promise<number> {
    const result = await pool.query(
      `
      DELETE FROM refresh_tokens
      WHERE token_hash = $1
      `,
      [tokenHash],
    );

    return result.rowCount ?? 0;
  },

  // Logs the user out everywhere, e.g. after a password reset.
  async deleteAllForUser(userId: number, db: Db = pool): Promise<void> {
    await db.query("DELETE FROM refresh_tokens WHERE user_id = $1", [userId]);
  },
};
