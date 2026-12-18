import type { Pool, PoolClient } from "pg";
import { pool } from "@/config/database";

type Db = Pool | PoolClient;

export const roomRepository = {
  async findById(id: number, db: Db = pool) {
    const { rows } = await db.query("SELECT * FROM rooms WHERE id = $1", [
      id,
    ]);
    const row = rows[0];
    if (!row) return null;

    return {
      id: row.id,
      createdBy: row.created_by,
      name: row.name,
      description: row.description,
      mainLanguage: row.main_language,
      visibility: row.visibility,
      code: row.code,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },
  async findForUser(userId: number) {
    const { rows } = await pool.query(
      `SELECT
         r.id, r.created_by, r.name, r.description, r.main_language,
         r.visibility, r.code, r.created_at, r.updated_at,
         m.role,
         COALESCE((
           SELECT json_agg(json_build_object('userId', rm.user_id, 'role', rm.role) ORDER BY rm.joined_at)
           FROM room_members rm
           WHERE rm.room_id = r.id
         ), '[]'::json) AS members
       FROM room_members m
       JOIN rooms r ON r.id = m.room_id
       WHERE m.user_id = $1
       ORDER BY r.updated_at DESC`,
      [userId],
    );

    return rows.map((row) => ({
      id: row.id,
      createdBy: row.created_by,
      name: row.name,
      description: row.description,
      mainLanguage: row.main_language,
      visibility: row.visibility,
      code: row.code,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      role: row.role,
      members: row.members,
    }));
  },

  async getStatsForUser(userId: number) {
    const { rows } = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM room_members WHERE user_id = $1 AND role = 'owner')::int AS owned,
         (SELECT COUNT(*) FROM room_members WHERE user_id = $1 AND role <> 'owner')::int AS joined,
         (SELECT COUNT(*) FROM code_comments
           WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '7 days')::int AS comments_this_week,
         (SELECT COUNT(*) FROM code_comments cc
            JOIN rooms r ON r.id = cc.room_id
           WHERE r.created_by = $1 AND cc.user_id <> $1
             AND cc.created_at >= NOW() - INTERVAL '7 days')::int AS comments_on_your_rooms`,
      [userId],
    );

    const row = rows[0];
    return {
      owned: row.owned,
      joined: row.joined,
      commentsThisWeek: row.comments_this_week,
      commentsOnYourRooms: row.comments_on_your_rooms,
    };
  },
};
