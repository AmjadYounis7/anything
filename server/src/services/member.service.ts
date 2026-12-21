import { roomMemberRepository } from "@/repositories/roomMember.repository";
import { RoomRole } from "@/types/roles";
import { AppError } from "@/utils/AppError";

// Only the owner reaches these (checked in the route). The owner's own
// membership can't be changed, so a room always keeps its owner.
async function getOtherMemberRole(roomId: number, userId: number) {
  const result = await roomMemberRepository.findRole(roomId, userId);
  if (!result?.role) throw new AppError(404, "Member not found");
  if (result.role === RoomRole.Owner) {
    throw new AppError(400, "The owner's role can't be changed");
  }
  return result.role;
}

export const memberService = {
  async changeRole(roomId: number, userId: number, role: RoomRole) {
    await getOtherMemberRole(roomId, userId);
    await roomMemberRepository.updateRole(roomId, userId, role);
  },

  async remove(roomId: number, userId: number) {
    await getOtherMemberRole(roomId, userId);
    await roomMemberRepository.remove(roomId, userId);
  },
  async leave(roomId: number, userId: number) {
    const result = await roomMemberRepository.findRole(roomId, userId);
    if (result?.role === RoomRole.Owner) {
      throw new AppError(
        403,
        "The owner can't leave the room. Delete it instead.",
      );
    }
    await roomMemberRepository.remove(roomId, userId);
  },
};
