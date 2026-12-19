import { pool } from "@/config/database";

const SELECT_COMMENT = `
  SELECT c.id, c.room_id, c.user_id, c.line_number, c.comment_text,
         c.created_at, u.username
  FROM code_comments c
  JOIN users u ON u.id = c.user_id`;

function toComment(row: Record<string, any>) {
  return {
    id: row.id as number,
    roomId: row.room_id as number,
    userId: row.user_id as number,
    username: row.username as string,
    lineNumber: row.line_number as number,
    text: row.comment_text as string,
    createdAt: row.created_at as Date,
  };
}

export const commentRepository = {
  async findForRoom(roomId: number) {
    const { rows } = await pool.query(
      `${SELECT_COMMENT} WHERE c.room_id = $1
       ORDER BY c.line_number, c.created_at`,
      [roomId],
    );
    return rows.map(toComment);
  },

  async findById(id: number) {
    const { rows } = await pool.query(`${SELECT_COMMENT} WHERE c.id = $1`, [
      id,
    ]);
    return rows[0] ? toComment(rows[0]) : null;
  },

  async create(roomId: number, userId: number, line: number, text: string) {
    const { rows } = await pool.query(
      `INSERT INTO code_comments (room_id, user_id, line_number, comment_text)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [roomId, userId, line, text],
    );
    return this.findById(rows[0].id);
  },

  async delete(id: number) {
    await pool.query("DELETE FROM code_comments WHERE id = $1", [id]);
  },
};
