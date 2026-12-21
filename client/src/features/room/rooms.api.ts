import { request } from "@/lib/http";
import type {
  Invitation,
  PublicRoomsPage,
  Room,
  RoomFormValues,
  RoomRole,
  RoomStats,
} from "./rooms.types";

type Message = { message: string };
export type RunResult = {
  status:
    | "success"
    | "runtime_error"
    | "time_limit"
    | "memory_limit"
    | "output_limit";
  stdout: string;
  stderr: string;
  exitCode: number | null;
};

export type PublicRoomsQuery = {
  search: string;
  language: string;
  page: number;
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
  runCode(roomId: number, code: string) {
    return request<{ result: RunResult }>(`/api/rooms/${roomId}/run`, {
      method: "POST",
      body: { code },
    });
  },
  create(input: RoomFormValues) {
    return request<{ room: Room }>("/api/rooms", {
      method: "POST",
      body: input,
    });
  },
  update(roomId: number, input: RoomFormValues) {
    return request<{ room: Room }>(`/api/rooms/${roomId}`, {
      method: "PUT",
      body: input,
    });
  },
  remove(roomId: number) {
    return request<Message>(`/api/rooms/${roomId}`, { method: "DELETE" });
  },

  listPublic({ search, language, page }: PublicRoomsQuery) {
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set("search", search);
    if (language) params.set("language", language);
    return request<PublicRoomsPage>(`/api/rooms/public?${params}`);
  },
  joinPublic(roomId: number) {
    return request<{ role: RoomRole }>(`/api/rooms/${roomId}/join`, {
      method: "POST",
    });
  },
  leave(roomId: number) {
    return request<Message>(`/api/rooms/${roomId}/leave`, { method: "POST" });
  },

  invite(roomId: number, email: string, role: RoomRole) {
    return request<Message>(`/api/rooms/${roomId}/invitations`, {
      method: "POST",
      body: { email, role },
    });
  },
  changeRole(roomId: number, userId: number, role: RoomRole) {
    return request<Message>(`/api/rooms/${roomId}/members/${userId}`, {
      method: "PATCH",
      body: { role },
    });
  },
  removeMember(roomId: number, userId: number) {
    return request<Message>(`/api/rooms/${roomId}/members/${userId}`, {
      method: "DELETE",
    });
  },

  myInvitations() {
    return request<{ invitations: Invitation[] }>("/api/invitations");
  },
  acceptInvitation(token: string) {
    return request<{ roomId: number }>(`/api/invitations/${token}/accept`, {
      method: "POST",
    });
  },
  declineInvitation(token: string) {
    return request<Message>(`/api/invitations/${token}/decline`, {
      method: "POST",
    });
  },
};
