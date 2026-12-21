import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(`
    -- 1. ROOM NAMES ARE UNIQUE (ignoring upper/lower case)
    -- Rooms that already share a name keep it for the oldest room; the
    -- others get their id added, e.g. "Sorting practice (12)".
    DO $$
    BEGIN
      WHILE EXISTS (
        SELECT 1 FROM rooms GROUP BY LOWER(name) HAVING COUNT(*) > 1
      ) LOOP
        UPDATE rooms r
        SET name = LEFT(r.name, 88) || ' (' || r.id || ')'
        FROM (
          SELECT id,
                 ROW_NUMBER() OVER (PARTITION BY LOWER(name) ORDER BY id) AS n
          FROM rooms
        ) ranked
        WHERE ranked.id = r.id AND ranked.n > 1;
      END LOOP;
    END $$;

    CREATE UNIQUE INDEX rooms_name_unique ON rooms (LOWER(name));

    -- 2. PASSWORD RESET TOKENS ("Forgot password")
    -- Only the hash of the token is stored; the token itself is in the email.
    CREATE TABLE password_reset_tokens (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      user_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
      token_hash VARCHAR(64) NOT NULL UNIQUE,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE INDEX idx_password_reset_tokens_user_id
      ON password_reset_tokens(user_id);
  `);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(`
    DROP TABLE IF EXISTS password_reset_tokens;
    DROP INDEX IF EXISTS rooms_name_unique;
  `);
}
