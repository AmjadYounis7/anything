import { pool } from "@/config/database";

const HISTORY_LIMIT = 50;

function toMessage(row: Record<string, any>) {
  return {
    id: row.id as number,
    userId: row.user_id as number,
    username: row.username as string,
    text: row.message as string,
    createdAt: row.created_at as Date,
  };
}

export const messageRepository = {
  // The latest messages, oldest first, so the chat reads top to bottom.
  async findRecent(roomId: number) {
    const { rows } = await pool.query(
      `SELECT * FROM (
         SELECT m.id, m.user_id, m.message, m.created_at, u.username
         FROM room_messages m
         JOIN users u ON u.id = m.user_id
         WHERE m.room_id = $1
         ORDER BY m.created_at DESC
         LIMIT $2
       ) recent
       ORDER BY created_at`,
      [roomId, HISTORY_LIMIT],
    );
    return rows.map(toMessage);
  },

  async create(roomId: number, userId: number, text: string) {
    const { rows } = await pool.query(
      `WITH inserted AS (
         INSERT INTO room_messages (room_id, user_id, message)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, message, created_at
       )
       SELECT inserted.*, u.username
       FROM inserted JOIN users u ON u.id = inserted.user_id`,
      [roomId, userId, text],
    );
    return toMessage(rows[0]);
  },
};
