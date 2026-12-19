import { pool, type Db } from "@/config/database";
import type { RoomRole } from "@/types/roles";

export type InvitationStatus = "pending" | "accepted" | "declined" | "expired";

type NewInvitation = {
  roomId: number;
  invitedBy: number;
  email: string;
  role: RoomRole;
  token: string;
  expiresAt: Date;
};

export const invitationRepository = {
  async create(input: NewInvitation, db: Db = pool) {
    await db.query(
      `INSERT INTO invitations
         (room_id, invited_by, invitee_email, invited_role, token, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        input.roomId,
        input.invitedBy,
        input.email,
        input.role,
        input.token,
        input.expiresAt,
      ],
    );
  },

  // An old pending invite for the same email stops working once a new one is sent.
  async expirePending(roomId: number, email: string, db: Db = pool) {
    await db.query(
      `UPDATE invitations SET status = 'expired'
       WHERE room_id = $1 AND invitee_email = $2 AND status = 'pending'`,
      [roomId, email],
    );
  },

  // Locks the invitation row so two requests can't use it at the same time.
  async findByTokenForUpdate(token: string, db: Db = pool) {
    const { rows } = await db.query(
      `SELECT id, room_id, invitee_email, invited_role, status, expires_at
       FROM invitations
       WHERE token = $1
       FOR UPDATE`,
      [token],
    );
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id as number,
      roomId: row.room_id as number,
      inviteeEmail: row.invitee_email as string,
      invitedRole: row.invited_role as RoomRole,
      status: row.status as InvitationStatus,
      expiresAt: row.expires_at as Date,
    };
  },

  // Pending, unexpired invitations for one email, newest first.
  async findPendingForEmail(email: string) {
    const { rows } = await pool.query(
      `SELECT i.token, i.invited_role, i.expires_at, i.created_at,
              r.id AS room_id, r.name AS room_name, u.username AS invited_by
       FROM invitations i
       JOIN rooms r ON r.id = i.room_id
       JOIN users u ON u.id = i.invited_by
       WHERE i.invitee_email = $1
         AND i.status = 'pending'
         AND i.expires_at > NOW()
       ORDER BY i.created_at DESC`,
      [email],
    );
    return rows.map((row) => ({
      token: row.token as string,
      role: row.invited_role as RoomRole,
      roomId: row.room_id as number,
      roomName: row.room_name as string,
      invitedBy: row.invited_by as string,
      expiresAt: row.expires_at as Date,
    }));
  },

  async setStatus(id: number, status: InvitationStatus, db: Db = pool) {
    await db.query("UPDATE invitations SET status = $2 WHERE id = $1", [
      id,
      status,
    ]);
  },
};
