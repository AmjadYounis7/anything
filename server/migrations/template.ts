import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(`
    -- 1. USERS
    CREATE TABLE users (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      CONSTRAINT users_email_lowercase
        CHECK (email = LOWER(email))
    );

    -- 2. ROOMS
    CREATE TABLE rooms (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      created_by INTEGER NOT NULL REFERENCES users(id),
      name VARCHAR(100) NOT NULL,
      description TEXT,
      main_language VARCHAR(50) NOT NULL DEFAULT 'javascript',
      visibility VARCHAR(10) NOT NULL DEFAULT 'private',
      code TEXT NOT NULL DEFAULT 'console.log("Hello, World!");',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      CONSTRAINT rooms_visibility_check
        CHECK (visibility IN ('public', 'private'))
    );

    -- 3. ROOM MEMBERS
    CREATE TABLE room_members (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      room_id INTEGER NOT NULL
        REFERENCES rooms(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
      role VARCHAR(10) NOT NULL,
      joined_at TIMESTAMP NOT NULL DEFAULT NOW(),
      CONSTRAINT room_members_role_check
        CHECK (role IN ('owner', 'editor','guest')),
      CONSTRAINT room_members_unique_user
        UNIQUE (room_id, user_id)
    );

    -- 4. INVITATIONS
    CREATE TABLE invitations (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      room_id INTEGER NOT NULL
        REFERENCES rooms(id) ON DELETE CASCADE,
      invited_by INTEGER NOT NULL REFERENCES users(id),
      invitee_email VARCHAR(255) NOT NULL,
      invited_role VARCHAR(10) NOT NULL,
      token VARCHAR(64) NOT NULL UNIQUE,
      status VARCHAR(10) NOT NULL DEFAULT 'pending',
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      CONSTRAINT invitations_role_check
        CHECK (invited_role IN ('editor','guest')),
      CONSTRAINT invitations_status_check
        CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
      CONSTRAINT invitations_email_lowercase
        CHECK (invitee_email = LOWER(invitee_email))
    );

    -- 5. CODE COMMENTS
    CREATE TABLE code_comments (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      room_id INTEGER NOT NULL
        REFERENCES rooms(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id),
      line_number INTEGER NOT NULL,
      comment_text TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      CONSTRAINT code_comments_line_check
        CHECK (line_number > 0)
    );

    -- 6. ROOM MESSAGES
    CREATE TABLE room_messages (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      room_id INTEGER NOT NULL
        REFERENCES rooms(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id),
      message TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    -- 7. REFRESH TOKENS
    CREATE TABLE refresh_tokens (
      id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      user_id INTEGER NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,
      token_hash VARCHAR(64) NOT NULL UNIQUE,
      expires_at TIMESTAMP NOT NULL,
      revoked_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    -- INDEXES
    CREATE INDEX idx_rooms_created_by
      ON rooms(created_by);

    CREATE INDEX idx_room_members_user_id
      ON room_members(user_id);

    CREATE INDEX idx_invitations_room_email
      ON invitations(room_id, invitee_email);

    CREATE INDEX idx_code_comments_room_id
      ON code_comments(room_id);

    CREATE INDEX idx_room_messages_room_created
      ON room_messages(room_id, created_at);

    CREATE INDEX idx_refresh_tokens_user_id
      ON refresh_tokens(user_id);
  `);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(`
    DROP TABLE IF EXISTS refresh_tokens;
    DROP TABLE IF EXISTS room_messages;
    DROP TABLE IF EXISTS code_comments;
    DROP TABLE IF EXISTS invitations;
    DROP TABLE IF EXISTS room_members;
    DROP TABLE IF EXISTS rooms;
    DROP TABLE IF EXISTS users;
  `);
}
