import { pool } from "@/config/database";
import { CreateRoomInput } from "@/schemas/room.schema";
export const roomRepository = {
  async findById(id: number) {
    const { rows } = await pool.query(
      `
    SELECT
      r.*,
      COALESCE((
        SELECT json_agg(
          json_build_object(
            'userId', rm.user_id,
            'role', rm.role
          )
          ORDER BY rm.joined_at
        )
        FROM room_members rm
        WHERE rm.room_id = r.id
      ), '[]'::json) AS members
    FROM rooms r
    WHERE r.id = $1
    `,
      [id],
    );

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
      members: row.members,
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

  async create(userId: number, input: CreateRoomInput) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const { rows } = await client.query(
        `
      INSERT INTO rooms (created_by, name, description, main_language, visibility)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, created_by, name, description, main_language,
                visibility, code, created_at, updated_at
      `,
        [
          userId,
          input.name,
          input.description,
          input.mainLanguage,
          input.visibility,
        ],
      );

      const room = rows[0];

      await client.query(
        `
      INSERT INTO room_members (room_id, user_id, role)
      VALUES ($1, $2, 'owner')
      `,
        [room.id, userId],
      );

      await client.query("COMMIT");

      return {
        id: room.id,
        createdBy: room.created_by,
        name: room.name,
        description: room.description,
        mainLanguage: room.main_language,
        visibility: room.visibility,
        code: room.code,
        createdAt: room.created_at,
        updatedAt: room.updated_at,
        role: "owner",
        members: [{ userId, role: "owner" }],
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
};
