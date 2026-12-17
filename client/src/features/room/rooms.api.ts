import { request } from "@/lib/http";
import type { Room, RoomRole, RoomStats } from "./rooms.types";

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
};
