import { pool, type Db } from "@/config/database";
import type { RoomRole } from "@/types/roles";

export const roomMemberRepository = {
  // One query, three outcomes:
  //   null              → the room does not exist
  //   { role: null }    → the room exists, but this user is not a member
  //   { role: "owner" } → member with that role
  async findRole(
    roomId: number,
    userId: number,
    db: Db = pool,
  ): Promise<{ role: RoomRole | null } | null> {
    const { rows } = await db.query(
      `SELECT m.role
       FROM rooms r
       LEFT JOIN room_members m ON m.room_id = r.id AND m.user_id = $2
       WHERE r.id = $1`,
      [roomId, userId],
    );
    return rows[0] ?? null;
  },

  async isMemberByEmail(roomId: number, email: string) {
    const { rowCount } = await pool.query(
      `SELECT 1 FROM room_members m
       JOIN users u ON u.id = m.user_id
       WHERE m.room_id = $1 AND u.email = $2`,
      [roomId, email],
    );
    return (rowCount ?? 0) > 0;
  },

  // Returns null when the user is already a member (unique room_id + user_id).
  async add(roomId: number, userId: number, role: RoomRole, db: Db = pool) {
    const { rows } = await db.query(
      `INSERT INTO room_members (room_id, user_id, role)
       VALUES ($1, $2, $3)
       ON CONFLICT (room_id, user_id) DO NOTHING
       RETURNING role, joined_at`,
      [roomId, userId, role],
    );
    const row = rows[0];
    if (!row) return null;
    return { role: row.role as RoomRole, joinedAt: row.joined_at as Date };
  },

  async updateRole(roomId: number, userId: number, role: RoomRole) {
    await pool.query(
      "UPDATE room_members SET role = $3 WHERE room_id = $1 AND user_id = $2",
      [roomId, userId, role],
    );
  },

  async remove(roomId: number, userId: number) {
    await pool.query(
      "DELETE FROM room_members WHERE room_id = $1 AND user_id = $2",
      [roomId, userId],
    );
  },
};
