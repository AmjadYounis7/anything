import { pool, type Db } from "@/config/database";

export const passwordResetRepository = {
  // A user has one working link at a time: asking again replaces it.
  async replaceForUser(userId: number, tokenHash: string, db: Db = pool) {
    await db.query("DELETE FROM password_reset_tokens WHERE user_id = $1", [
      userId,
    ]);
    await db.query(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '1 hour')`,
      [userId, tokenHash],
    );
  },

  async wasRequestedRecently(userId: number): Promise<boolean> {
    const result = await pool.query(
      `SELECT 1 FROM password_reset_tokens
       WHERE user_id = $1 AND created_at > NOW() - INTERVAL '1 minute'`,
      [userId],
    );
    return (result.rowCount ?? 0) > 0;
  },

  // Uses the token up. Returns the user it belongs to, or null when the
  // token is unknown, already used or expired.
  async consume(tokenHash: string, db: Db = pool): Promise<number | null> {
    const result = await db.query(
      `DELETE FROM password_reset_tokens
       WHERE token_hash = $1
       RETURNING user_id, expires_at > NOW() AS valid`,
      [tokenHash],
    );
    const row = result.rows[0];
    return row?.valid ? (row.user_id as number) : null;
  },
};
