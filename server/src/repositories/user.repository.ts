import { pool, type Db } from "@/config/database";
import { User } from "@/models/user.model";

const toUser = (row: Record<string, any>) =>
  new User(row.id, row.username, row.email, row.created_at);

export const userRepository = {
  async emailExists(email: string, exceptUserId = 0): Promise<boolean> {
    const result = await pool.query(
      "SELECT 1 FROM users WHERE email = $1 AND id <> $2",
      [email, exceptUserId],
    );
    return (result.rowCount ?? 0) > 0;
  },

  async usernameExists(username: string, exceptUserId = 0): Promise<boolean> {
    const result = await pool.query(
      "SELECT 1 FROM users WHERE LOWER(username) = LOWER($1) AND id <> $2",
      [username, exceptUserId],
    );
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
    return toUser(result.rows[0]);
  },

  async findById(id: number): Promise<User | null> {
    const result = await pool.query(
      "SELECT id, username, email, created_at FROM users WHERE id = $1",
      [id],
    );
    return result.rows[0] ? toUser(result.rows[0]) : null;
  },

  async findByEmail(email: string): Promise<User | null> {
    const result = await pool.query(
      "SELECT id, username, email, created_at FROM users WHERE email = $1",
      [email],
    );
    return result.rows[0] ? toUser(result.rows[0]) : null;
  },

  async setPasswordHash(id: number, passwordHash: string, db: Db = pool) {
    await db.query(
      "UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1",
      [id, passwordHash],
    );
  },

  // Only for checking a password. Never send the hash to the client.
  async findPasswordHash(by: { id: number } | { email: string }) {
    const [column, value] = "id" in by ? ["id", by.id] : ["email", by.email];
    const result = await pool.query(
      `SELECT id, password_hash FROM users WHERE ${column} = $1`,
      [value],
    );
    const row = result.rows[0];
    return row
      ? { id: row.id as number, hash: row.password_hash as string }
      : null;
  },

  async update(
    id: number,
    fields: { username: string; email: string; passwordHash?: string },
  ): Promise<User> {
    const result = await pool.query(
      `UPDATE users
       SET username = $2, email = $3,
           password_hash = COALESCE($4, password_hash), updated_at = NOW()
       WHERE id = $1
       RETURNING id, username, email, created_at`,
      [id, fields.username, fields.email, fields.passwordHash ?? null],
    );
    return toUser(result.rows[0]);
  },
};
