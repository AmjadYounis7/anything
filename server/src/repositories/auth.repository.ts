
import { pool } from "@/config/database";

export class AuthRepository {
  async findUserByEmail(email: string) {
    const result = await pool.query(
      `
      SELECT id, username, email, password_hash
      FROM users
      WHERE email = $1
      LIMIT 1
      `,
      [email]
    );

    return result.rows[0] ?? null;
  }
}

export const authRepository = new AuthRepository();
