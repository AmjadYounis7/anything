import type { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import { ACCESS_COOKIE_NAME } from "@/config/cookies";
import { env } from "@/config/env";
import { roomMemberRepository } from "@/repositories/roomMember.repository";
import { userRepository } from "@/repositories/user.repository";
import { verifyAccessToken } from "@/utils/tokens";
import { liveCode } from "./liveCode";
import { broadcastPresence, registerRoomHandlers } from "./room.handlers";

let io: Server | null = null;

const roomChannel = (roomId: number) => `room:${roomId}`;

function readCookie(header: string | undefined, name: string) {
  const pair = header
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return pair ? decodeURIComponent(pair.slice(name.length + 1)) : undefined;
}

// Same access-token cookie as the REST API.
async function authenticate(socket: Socket, next: (err?: Error) => void) {
  try {
    const token = readCookie(
      socket.handshake.headers.cookie,
      ACCESS_COOKIE_NAME,
    );
    const { userId } = verifyAccessToken(token ?? "");
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("User not found");
    socket.data.user = { id: user.id, username: user.username };
    next();
  } catch {
    next(new Error("unauthorized"));
  }
}

export function initSocket(server: HttpServer) {
  io = new Server(server, {
    cors: { origin: env.clientUrls, credentials: true },
  });
  io.use(authenticate);
  io.on("connection", (socket) => registerRoomHandlers(io!, socket));
}

// Tells everyone in a room that something changed, so their pages reload it.
export function notifyRoom(roomId: number, event: string) {
  io?.to(roomChannel(roomId)).emit(event);
  if (event === "room:deleted") {
    liveCode.discard(roomId);
    io?.in(roomChannel(roomId)).socketsLeave(roomChannel(roomId));
  }
}

// After a role change or removal, update open sockets so the new role
// applies right away. Removed members are sent out of the room.
export async function syncRoomMembers(roomId: number) {
  if (!io) return;
  const sockets = await io.in(roomChannel(roomId)).fetchSockets();

  for (const socket of sockets) {
    const result = await roomMemberRepository.findRole(
      roomId,
      socket.data.user.id,
    );
    if (result?.role) {
      socket.data.role = result.role;
    } else {
      socket.emit("room:removed");
      socket.leave(roomChannel(roomId));
      socket.data.roomId = undefined;
      socket.data.role = undefined;
    }
  }
  notifyRoom(roomId, "members:changed");
  await broadcastPresence(io, roomId);
}
