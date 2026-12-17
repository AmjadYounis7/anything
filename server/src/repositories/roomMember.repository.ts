import { pool } from "@/config/database";
import type { RoomRole } from "@/types/roles";

export const roomMemberRepository = {
  // One query, three outcomes:
  //   null              → the room does not exist
  //   { role: null }    → the room exists, but this user is not a member
  //   { role: "owner" } → member with that role
  async findRole(roomId: number, userId: number) {
    const { rows } = await pool.query(
      `SELECT m.role
       FROM rooms r
       LEFT JOIN room_members m ON m.room_id = r.id AND m.user_id = $2
       WHERE r.id = $1`,
      [roomId, userId],
    );
    return rows[0] ?? null;
  },
};
