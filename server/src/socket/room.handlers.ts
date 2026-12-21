import type { Server, Socket } from "socket.io";
import { roomMemberRepository } from "@/repositories/roomMember.repository";
import { roomRepository } from "@/repositories/room.repository";
import { roomIdSchema } from "@/schemas/room.schema";
import { chatService } from "@/services/chat.service";
import { WRITER_ROLES } from "@/types/roles";
import { liveCode } from "./liveCode";

const channel = (roomId: number) => `room:${roomId}`;

type Ack = (reply: object) => void;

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

    // Last person left: save, then forget the room unless someone came back
    // while it was saving.
    const isEmpty = () => !io.sockets.adapter.rooms.get(channel(id))?.size;
    if (isEmpty()) {
      await liveCode.save(id);
      if (isEmpty()) liveCode.discard(id);
    } else {
      await broadcastPresence(io, id);
    }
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

    if (roomId() !== id) await leaveRoom();
    socket.join(channel(id));
    socket.data.roomId = id;
    socket.data.role = member.role;

    // { code, version, session }. Joining and reading the code happen in the
    // same tick, so every later change reaches this socket as an update.
    ack(liveCode.open(id, room.code));
    await broadcastPresence(io, id);
  });

  // Changes typed on top of `version`. Accepted changes go to everyone in
  // the room, the sender included (that is how it learns they were accepted).
  socket.on("code:push", (version: unknown, updates: unknown, ack: Ack) => {
    if (typeof ack !== "function") return;
    const id = roomId();
    const accepted =
      id && canWrite() ? liveCode.push(id, version, updates) : null;
    if (accepted) io.to(channel(id!)).emit("code:updates", accepted);
    ack({ ok: accepted !== null });
  });

  // Asks for the changes after `version`, e.g. after a reconnect.
  socket.on("code:pull", (session: unknown, version: unknown, ack: Ack) => {
    if (typeof ack !== "function") return;
    const id = roomId();
    ack((id && liveCode.pull(id, session, version)) || {});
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
