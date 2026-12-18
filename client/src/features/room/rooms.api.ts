
import { request } from "@/lib/http";
import type { Room, RoomRole, RoomStats } from "./rooms.types";

export type CreateRoomInput = {
  name: string;
  description: string;
  mainLanguage: string;
  visibility: "public" | "private";
};

export const roomsApi = {
  list() {
    return request<{ rooms: Room[] }>("/api/rooms");
  },

  stats() {
    return request<{ stats: RoomStats }>("/api/rooms/stats");
  },

  getOne(roomId: number) {
    return request<{ room: Room; role: RoomRole }>(`/api/rooms/${roomId}`);
  },

  create(input: CreateRoomInput) {
    return request<{ message: string; room: Room }>("/api/rooms", {
      method: "POST",
      body: input,
    });
  },
};
