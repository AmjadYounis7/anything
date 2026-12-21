import { withTransaction } from "@/config/database";
import {
  PUBLIC_PAGE_SIZE,
  roomRepository,
} from "@/repositories/room.repository";
import { roomMemberRepository } from "@/repositories/roomMember.repository";
import type { PublicRoomsQuery, RoomFormInput } from "@/schemas/room.schema";
import { RoomRole } from "@/types/roles";
import { AppError } from "@/utils/AppError";

const NAME_TAKEN = "A room with this name already exists. Pick another name.";

// The check gives a clear message. The unique index in the database is what
// really guarantees it, so a race between two requests ends here as well.
async function withUniqueName<T>(
  name: string,
  exceptRoomId: number,
  work: () => Promise<T>,
) {
  if (await roomRepository.nameExists(name, exceptRoomId)) {
    throw new AppError(409, NAME_TAKEN);
  }
  try {
    return await work();
  } catch (error) {
    const { code, constraint } = error as {
      code?: string;
      constraint?: string;
    };
    if (code === "23505" && constraint === "rooms_name_unique") {
      throw new AppError(409, NAME_TAKEN);
    }
    throw error;
  }
}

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

  async listPublic(query: PublicRoomsQuery, userId: number) {
    const { rooms, total } = await roomRepository.findPublic(query, userId);
    return {
      rooms,
      page: query.page,
      totalPages: Math.max(1, Math.ceil(total / PUBLIC_PAGE_SIZE)),
    };
  },

  // The creator becomes the owner in the same transaction.
  async createRoom(userId: number, input: RoomFormInput) {
    return withUniqueName(input.name, 0, () =>
      withTransaction(async (client) => {
        const room = await roomRepository.create(userId, input, client);
        await roomMemberRepository.add(room.id, userId, RoomRole.Owner, client);
        return room;
      }),
    );
  },

  async updateRoom(roomId: number, input: RoomFormInput) {
    await withUniqueName(input.name, roomId, () =>
      roomRepository.update(roomId, input),
    );
    return this.getRoom(roomId);
  },

  async deleteRoom(roomId: number) {
    await roomRepository.delete(roomId);
  },

  // Anyone can join a public room, always as a guest.
  async joinPublicRoom(roomId: number, userId: number) {
    const room = await this.getRoom(roomId);
    if (room.visibility !== "public") {
      throw new AppError(403, "This room is private. You need an invitation.");
    }

    const member = await roomMemberRepository.add(
      roomId,
      userId,
      RoomRole.Guest,
    );
    if (!member) throw new AppError(409, "You are already in this room");
    return { room, role: member.role };
  },
};
