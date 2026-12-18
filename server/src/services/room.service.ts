import { roomMemberRepository } from "@/repositories/roomMember.repository";
import { roomRepository } from "@/repositories/room.repository";
import type { RoomRole } from "@/types/roles";
import { AppError } from "@/utils/AppError";
import { CreateRoomInput } from "@/schemas/room.schema";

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

  async createRoom(userId: number, input: CreateRoomInput) {
    return roomRepository.create(userId, input);
  },
};
