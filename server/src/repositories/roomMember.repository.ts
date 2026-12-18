import type { Pool, PoolClient } from "pg";
import { pool } from "@/config/database";
import type { RoomRole } from "@/types/roles";

type Db = Pool | PoolClient;

export const roomMemberRepository = {
  // One query, three outcomes:
  //   null              → the room does not exist
  //   { role: null }    → the room exists, but this user is not a member
  //   { role: "owner" } → member with that role
  async findRole(roomId: number, userId: number, db: Db = pool) {
    const { rows } = await db.query(
      `SELECT m.role
       FROM rooms r
       LEFT JOIN room_members m ON m.room_id = r.id AND m.user_id = $2
       WHERE r.id = $1`,
      [roomId, userId],
    );
    return rows[0] ?? null;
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
    return { role: row.role as RoomRole, joinedAt: row.joined_at };
  },
};
