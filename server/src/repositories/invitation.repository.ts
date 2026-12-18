import type { Pool, PoolClient } from "pg";
import { pool } from "@/config/database";
import type { RoomRole } from "@/types/roles";

type Db = Pool | PoolClient;

export type InvitationStatus = "pending" | "accepted" | "declined" | "expired";

export const invitationRepository = {
  // Locks the invitation row so two requests can't accept it at the same time.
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

  async markAccepted(id: number, db: Db = pool) {
    await db.query(
      "UPDATE invitations SET status = 'accepted' WHERE id = $1",
      [id],
    );
  },
};
