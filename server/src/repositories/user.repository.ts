import { pool } from "@/config/database";
import { User } from "@/models/user.model";

export const userRepository = {
  async emailExists(email: string): Promise<boolean> {
    const sql = "SELECT 1 FROM users WHERE email = $1";
    const result = await pool.query(sql, [email]);
    return (result.rowCount ?? 0) > 0;
  },

  async usernameExists(username: string): Promise<boolean> {
    const sql = "SELECT 1 FROM users WHERE LOWER(username) = LOWER($1)";
    const result = await pool.query(sql, [username]);
    return (result.rowCount ?? 0) > 0;
  },

  async create(
    username: string,
    email: string,
    passwordHash: string,
  ): Promise<User> {
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at`,
      [username, email, passwordHash],
    );

    const row = result.rows[0];
    return new User(row.id, row.username, row.email, row.created_at);
  },

  async findById(id: number): Promise<User | null> {
    const result = await pool.query(
      "SELECT id, username, email, created_at FROM users WHERE id = $1",
      [id],
    );

    const row = result.rows[0];
    if (!row) return null;

    return new User(row.id, row.username, row.email, row.created_at);
  },
};
