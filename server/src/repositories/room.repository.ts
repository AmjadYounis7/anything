import { pool, type Db } from "@/config/database";
import type { PublicRoomsQuery, RoomFormInput } from "@/schemas/room.schema";

export const PUBLIC_PAGE_SIZE = 9;

// Members of room "r" as JSON: [{ userId, username, role }]
const MEMBERS_JSON = `COALESCE((
  SELECT json_agg(
    json_build_object('userId', u.id, 'username', u.username, 'role', rm.role)
    ORDER BY rm.joined_at
  )
  FROM room_members rm
  JOIN users u ON u.id = rm.user_id
  WHERE rm.room_id = r.id
), '[]'::json)`;

function toRoom(row: Record<string, any>) {
  return {
    id: row.id as number,
    createdBy: row.created_by as number,
    name: row.name as string,
    description: row.description as string | null,
    mainLanguage: row.main_language as string,
    visibility: row.visibility as "public" | "private",
    code: row.code as string,
    createdAt: row.created_at as Date,
    updatedAt: row.updated_at as Date,
  };
}

export const roomRepository = {
  async findById(id: number, db: Db = pool) {
    const { rows } = await db.query(
      `SELECT r.*, ${MEMBERS_JSON} AS members FROM rooms r WHERE r.id = $1`,
      [id],
    );
    const row = rows[0];
    if (!row) return null;
    return { ...toRoom(row), members: row.members };
  },

  async findForUser(userId: number) {
    const { rows } = await pool.query(
      `SELECT r.*, m.role, ${MEMBERS_JSON} AS members
       FROM room_members m
       JOIN rooms r ON r.id = m.room_id
       WHERE m.user_id = $1
       ORDER BY r.updated_at DESC`,
      [userId],
    );
    return rows.map((row) => ({
      ...toRoom(row),
      role: row.role,
      members: row.members,
    }));
  },

  // One page of public rooms, with the caller's role when they are a member.
  async findPublic(query: PublicRoomsQuery, userId: number) {
    const search = query.search ? `%${query.search}%` : null;
    const { rows } = await pool.query(
      `SELECT r.*, u.username AS owner_name,
         (SELECT COUNT(*) FROM room_members WHERE room_id = r.id)::int AS member_count,
         (SELECT role FROM room_members WHERE room_id = r.id AND user_id = $1) AS my_role,
         COUNT(*) OVER()::int AS total
       FROM rooms r
       JOIN users u ON u.id = r.created_by
       WHERE r.visibility = 'public'
         AND ($2::text IS NULL OR r.name ILIKE $2 OR r.description ILIKE $2)
         AND ($3::text IS NULL OR r.main_language = $3)
       ORDER BY r.updated_at DESC
       LIMIT $4 OFFSET $5`,
      [
        userId,
        search,
        query.language ?? null,
        PUBLIC_PAGE_SIZE,
        (query.page - 1) * PUBLIC_PAGE_SIZE,
      ],
    );

    const rooms = rows.map((row) => ({
      ...toRoom(row),
      ownerName: row.owner_name as string,
      memberCount: row.member_count as number,
      myRole: row.my_role as string | null,
    }));
    return { rooms, total: (rows[0]?.total as number) ?? 0 };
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

  // Room names are unique for the whole site, ignoring upper/lower case.
  async nameExists(name: string, exceptRoomId = 0, db: Db = pool) {
    const result = await db.query(
      "SELECT 1 FROM rooms WHERE LOWER(name) = LOWER($1) AND id <> $2",
      [name, exceptRoomId],
    );
    return (result.rowCount ?? 0) > 0;
  },

  async create(userId: number, input: RoomFormInput, db: Db = pool) {
    const { rows } = await db.query(
      `INSERT INTO rooms (created_by, name, description, main_language, visibility)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        userId,
        input.name,
        input.description,
        input.mainLanguage,
        input.visibility,
      ],
    );
    return toRoom(rows[0]);
  },

  async update(id: number, input: RoomFormInput) {
    await pool.query(
      `UPDATE rooms
       SET name = $2, description = $3, main_language = $4,
           visibility = $5, updated_at = NOW()
       WHERE id = $1`,
      [id, input.name, input.description, input.mainLanguage, input.visibility],
    );
  },

  async saveCode(id: number, code: string) {
    await pool.query(
      "UPDATE rooms SET code = $2, updated_at = NOW() WHERE id = $1",
      [id, code],
    );
  },

  async delete(id: number) {
    await pool.query("DELETE FROM rooms WHERE id = $1", [id]);
  },
};
