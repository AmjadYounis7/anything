import { pool } from "@/config/database";

export const refreshTokenRepository = {
  async deleteByTokenHash(tokenHash: string): Promise<number> {
    const result = await pool.query(
      "DELETE FROM refresh_tokens WHERE token_hash = $1",
      [tokenHash],
    );
    return result.rowCount ?? 0;
  },
};
