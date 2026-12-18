import { pool } from "@/config/database";
import { invitationRepository } from "@/repositories/invitation.repository";
import { roomMemberRepository } from "@/repositories/roomMember.repository";
import { roomRepository } from "@/repositories/room.repository";
import { userRepository } from "@/repositories/user.repository";
import type { RoomRole } from "@/types/roles";
import { AppError } from "@/utils/AppError";

export const roomService = {
  async getRoleOrThrow(roomId: number, userId: number): Promise<RoomRole> {
    const result = await roomMemberRepository.findRole(roomId, userId);

    if (!result) throw new AppError(404, "Room not found");
    if (!result.role) {
      throw new AppError(403, "You are not a member of this room");
    }
    return result.role;
  },

  async getRoom(roomId: number) {
    const room = await roomRepository.findById(roomId);
    if (!room) throw new AppError(404, "Room not found");
    return room;
  },
  async listMyRooms(userId: number) {
    return roomRepository.findForUser(userId);
  },

  async getStats(userId: number) {
    return roomRepository.getStatsForUser(userId);
  },

  // Joining always goes through an email invitation, for public and
  // private rooms alike. The invitation must have been sent to the logged-in
  // user's email, still be pending and not be expired. The user gets the
  // invited role and the invitation is marked accepted.
  async joinRoom(userId: number, token: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError(401, "Authentication required");

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const invitation = await invitationRepository.findByTokenForUpdate(
        token,
        client,
      );
      if (!invitation) throw new AppError(404, "Invitation not found");

      if (invitation.inviteeEmail !== user.email.toLowerCase()) {
        throw new AppError(403, "This invitation was sent to another email");
      }
      if (invitation.status !== "pending") {
        throw new AppError(410, "This invitation is no longer valid");
      }
      if (invitation.expiresAt.getTime() <= Date.now()) {
        throw new AppError(410, "This invitation has expired");
      }

      const room = await roomRepository.findById(invitation.roomId, client);
      if (!room) throw new AppError(404, "Room not found");

      const member = await roomMemberRepository.add(
        room.id,
        userId,
        invitation.invitedRole,
        client,
      );
      if (!member) {
        throw new AppError(409, "You are already a member of this room");
      }

      await invitationRepository.markAccepted(invitation.id, client);

      await client.query("COMMIT");
      return { room, role: member.role, joinedAt: member.joinedAt };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },
};
