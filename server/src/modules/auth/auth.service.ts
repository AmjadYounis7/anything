import { DatabaseError } from "pg";
import { pool } from "@/config/database";
import { HttpError, type FieldErrors } from "@/lib/http-error";
import { hashPassword } from "@/lib/password";
import type { RegisterInput } from "@/modules/auth/auth.validation";

export interface PublicUser {
  id: number;
  username: string;
  email: string;
  createdAt: Date;
}

interface UserRow {
  id: number;
  username: string;
  email: string;
  created_at: Date;
}

function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    createdAt: row.created_at,
  };
}

const TAKEN_MESSAGE = "An account with these details already exists.";

export async function registerUser(input: RegisterInput): Promise<PublicUser> {
  // Check first so we can tell the user which field is taken.
  // Usernames are compared case-insensitively ("Amjad" and "amjad" clash).
  const existing = await pool.query<{ email: string; username: string }>(
    `SELECT email, username FROM users
     WHERE email = $1 OR LOWER(username) = LOWER($2)`,
    [input.email, input.username],
  );

  if (existing.rowCount && existing.rowCount > 0) {
    const errors: FieldErrors = {};
    for (const row of existing.rows) {
      if (row.email === input.email) {
        errors.email = "This email is already registered.";
      }
      if (row.username.toLowerCase() === input.username.toLowerCase()) {
        errors.username = "This username is already taken.";
      }
    }
    throw new HttpError(409, TAKEN_MESSAGE, errors);
  }

  const passwordHash = await hashPassword(input.password);

  try {
    const result = await pool.query<UserRow>(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at`,
      [input.username, input.email, passwordHash],
    );
    return toPublicUser(result.rows[0]!);
  } catch (error) {
    // Two sign-ups with the same details at the same moment: the UNIQUE
    // constraint catches the one that lost the race.
    if (error instanceof DatabaseError && error.code === "23505") {
      const field = error.constraint?.includes("email") ? "email" : "username";
      throw new HttpError(409, TAKEN_MESSAGE, {
        [field]:
          field === "email"
            ? "This email is already registered."
            : "This username is already taken.",
      });
    }
    throw error;
  }
}
