import crypto from "node:crypto";
import type { PoolClient } from "pg";
import { withTransaction } from "@/config/database";
import { invitationRepository } from "@/repositories/invitation.repository";
import { roomMemberRepository } from "@/repositories/roomMember.repository";
import { roomRepository } from "@/repositories/room.repository";
import { userRepository } from "@/repositories/user.repository";
import type { InviteInput } from "@/schemas/room.schema";
import { mailService } from "@/services/mail.service";
import { AppError } from "@/utils/AppError";

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

async function getUserOrThrow(userId: number) {
  const user = await userRepository.findById(userId);
  if (!user) throw new AppError(401, "Authentication required");
  return user;
}

export const invitationService = {
  // Saves the invitation and emails it. If the email fails, nothing is saved.
  async invite(roomId: number, inviterId: number, input: InviteInput) {
    const [room, inviter] = await Promise.all([
      roomRepository.findById(roomId),
      getUserOrThrow(inviterId),
    ]);
    if (!room) throw new AppError(404, "Room not found");

    if (await roomMemberRepository.isMemberByEmail(roomId, input.email)) {
      throw new AppError(409, "This person is already in the room");
    }

    await withTransaction(async (client) => {
      await invitationRepository.expirePending(roomId, input.email, client);
      await invitationRepository.create(
        {
          roomId,
          invitedBy: inviterId,
          email: input.email,
          role: input.role,
          token: crypto.randomBytes(24).toString("hex"),
          expiresAt: new Date(Date.now() + SEVEN_DAYS),
        },
        client,
      );
      await mailService.sendInvitation({
        to: input.email,
        roomName: room.name,
        invitedBy: inviter.username,
        role: input.role,
      });
    });
  },

  async listMine(userId: number) {
    const user = await getUserOrThrow(userId);
    return invitationRepository.findPendingForEmail(user.email);
  },

  // The invitation must be for the logged-in user's email, still be pending
  // and not be expired. The user gets the invited role.
  async accept(userId: number, token: string) {
    const user = await getUserOrThrow(userId);

    return withTransaction(async (client) => {
      const invitation = await this.findUsable(token, user.email, client);

      const member = await roomMemberRepository.add(
        invitation.roomId,
        userId,
        invitation.invitedRole,
        client,
      );
      if (!member) {
        throw new AppError(409, "You are already a member of this room");
      }

      await invitationRepository.setStatus(invitation.id, "accepted", client);
      return { roomId: invitation.roomId, role: member.role };
    });
  },

  async decline(userId: number, token: string) {
    const user = await getUserOrThrow(userId);

    await withTransaction(async (client) => {
      const invitation = await this.findUsable(token, user.email, client);
      await invitationRepository.setStatus(invitation.id, "declined", client);
    });
  },

  async findUsable(token: string, email: string, client: PoolClient) {
    const invitation = await invitationRepository.findByTokenForUpdate(
      token,
      client,
    );
    if (!invitation) throw new AppError(404, "Invitation not found");

    if (invitation.inviteeEmail !== email.toLowerCase()) {
      throw new AppError(403, "This invitation was sent to another email");
    }
    if (invitation.status !== "pending") {
      throw new AppError(410, "This invitation is no longer valid");
    }
    if (invitation.expiresAt.getTime() <= Date.now()) {
      throw new AppError(410, "This invitation has expired");
    }
    return invitation;
  },
};
