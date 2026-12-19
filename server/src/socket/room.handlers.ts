import type { Server, Socket } from "socket.io";
import { roomMemberRepository } from "@/repositories/roomMember.repository";
import { roomRepository } from "@/repositories/room.repository";
import { roomIdSchema } from "@/schemas/room.schema";
import { chatService } from "@/services/chat.service";
import { WRITER_ROLES } from "@/types/roles";
import { liveCode } from "./liveCode";

const MAX_CODE_LENGTH = 200_000;
const channel = (roomId: number) => `room:${roomId}`;

type Ack = (reply: { error?: string; code?: string }) => void;

// Everyone online in a room, once per user (a user may have two tabs open).
export async function broadcastPresence(io: Server, roomId: number) {
  const sockets = await io.in(channel(roomId)).fetchSockets();
  const users = new Map<number, object>();
  for (const { data } of sockets) {
    users.set(data.user.id, { ...data.user, role: data.role });
  }
  io.to(channel(roomId)).emit("presence", [...users.values()]);
}

export function registerRoomHandlers(io: Server, socket: Socket) {
  const user = socket.data.user as { id: number; username: string };
  const canWrite = () => WRITER_ROLES.includes(socket.data.role);
  const roomId = () => socket.data.roomId as number | undefined;

  async function leaveRoom() {
    const id = roomId();
    if (!id) return;
    socket.leave(channel(id));
    socket.data.roomId = undefined;
    socket.to(channel(id)).emit("cursor:remove", user.id);

    const left = await io.in(channel(id)).fetchSockets();
    if (left.length === 0) await liveCode.close(id);
    else await broadcastPresence(io, id);
  }

  socket.on("room:join", async (rawRoomId: unknown, ack: Ack) => {
    const parsed = roomIdSchema.safeParse(rawRoomId);
    if (!parsed.success) return ack({ error: "Invalid room id" });
    const id = parsed.data;

    const [member, room] = await Promise.all([
      roomMemberRepository.findRole(id, user.id),
      roomRepository.findById(id),
    ]);
    if (!room || !member?.role)
      return ack({ error: "You are not in this room" });

    await leaveRoom();
    socket.join(channel(id));
    socket.data.roomId = id;
    socket.data.role = member.role;

    ack({ code: liveCode.get(id) ?? room.code });
    await broadcastPresence(io, id);
  });

  socket.on("code:change", (code: unknown) => {
    const id = roomId();
    if (!id || !canWrite() || typeof code !== "string") return;
    if (code.length > MAX_CODE_LENGTH) return;

    liveCode.set(id, code);
    socket.to(channel(id)).emit("code:update", code);
  });

  socket.on("cursor:move", (head: unknown) => {
    const id = roomId();
    if (!id || typeof head !== "number" || head < 0) return;
    socket.to(channel(id)).emit("cursor:update", { ...user, head });
  });

  socket.on("chat:send", async (text: unknown, ack: Ack) => {
    const id = roomId();
    if (!id || !canWrite())
      return ack({ error: "You can't send messages here" });
    try {
      const message = await chatService.send(id, user.id, text);
      io.to(channel(id)).emit("chat:message", message);
      ack({});
    } catch (error) {
      ack({ error: (error as Error).message });
    }
  });

  socket.on("room:leave", () => void leaveRoom());
  socket.on("disconnecting", () => void leaveRoom());
}
